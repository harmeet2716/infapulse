"""
ServerPulse Flask REST API

Exposes live Nagios Core monitoring metrics, service statuses, alerts,
and Docker infrastructure details to the React dashboard.
"""

from __future__ import annotations

import os
from collections import deque
from datetime import datetime, timezone
from typing import Any

from flask import Flask, jsonify
from flask_cors import CORS

from docker_status import get_docker_containers
from nagios_parser import (
    NagiosDataUnavailableError,
    extract_cpu_metrics,
    extract_disk_metrics,
    extract_memory_metrics,
    parse_nagios_alerts,
    parse_status_dat,
)

NAGIOS_STATUS_FILE = os.getenv("NAGIOS_STATUS_FILE", "/nagios-var/status.dat")
NAGIOS_LOG_FILE = os.getenv("NAGIOS_LOG_FILE", "/nagios-log/nagios.log")
DOCKER_SOCK_PATH = os.getenv("DOCKER_SOCK_PATH", "/var/run/docker.sock")

app = Flask(__name__)
CORS(app)

# Rolling buffer of real Nagios CPU readings (deduplicated by host + last_check timestamp)
CPU_HISTORY: deque[dict[str, Any]] = deque(maxlen=60)


def _record_cpu_history(cpu_metrics: list[dict[str, Any]]) -> None:
    for item in cpu_metrics:
        if item["utilization_pct"] is None or not item["last_check"]:
            continue
        point_key = (item["host_name"], item["last_check_epoch"])
        if any((p["host_name"], p["last_check_epoch"]) == point_key for p in CPU_HISTORY):
            continue
        CPU_HISTORY.append(
            {
                "host_name": item["host_name"],
                "timestamp": item["last_check"],
                "last_check_epoch": item["last_check_epoch"],
                "utilization_pct": item["utilization_pct"],
                "load_1m": item["load_1m"],
                "status": item["status"],
            }
        )


def _load_nagios_snapshot() -> dict[str, Any]:
    data = parse_status_dat(NAGIOS_STATUS_FILE)
    cpu = extract_cpu_metrics(data["services"])
    _record_cpu_history(cpu)
    return data


@app.errorhandler(NagiosDataUnavailableError)
def handle_nagios_unavailable(exc: NagiosDataUnavailableError):
    return (
        jsonify(
            {
                "error": str(exc),
                "status": "unavailable",
                "timestamp": datetime.now(tz=timezone.utc).isoformat(),
            }
        ),
        503,
    )


@app.route("/api/health", methods=["GET"])
def api_health():
    """Backend health check and Nagios status file availability."""
    try:
        snapshot = _load_nagios_snapshot()
        return jsonify(
            {
                "status": "healthy",
                "nagios_connected": True,
                "hosts_count": len(snapshot["hosts"]),
                "services_count": len(snapshot["services"]),
                "timestamp": datetime.now(tz=timezone.utc).isoformat(),
            }
        )
    except NagiosDataUnavailableError as exc:
        return (
            jsonify(
                {
                    "status": "degraded",
                    "nagios_connected": False,
                    "error": str(exc),
                    "timestamp": datetime.now(tz=timezone.utc).isoformat(),
                }
            ),
            503,
        )


@app.route("/api/summary", methods=["GET"])
def api_summary():
    """Overall monitoring summary across hosts, services, and alerts."""
    snapshot = _load_nagios_snapshot()
    hosts = snapshot["hosts"]
    services = snapshot["services"]
    alerts = parse_nagios_alerts(NAGIOS_LOG_FILE, services, hosts)

    total_servers = len(hosts)
    online_servers = sum(1 for h in hosts if h["status"] == "OK")
    offline_servers = total_servers - online_servers
    active_alerts_count = len(alerts["active_alerts"])

    service_counts = {
        "OK": sum(1 for s in services if s["status"] == "OK"),
        "WARNING": sum(1 for s in services if s["status"] == "WARNING"),
        "CRITICAL": sum(1 for s in services if s["status"] == "CRITICAL"),
        "UNKNOWN": sum(1 for s in services if s["status"] == "UNKNOWN"),
    }

    if offline_servers > 0 or service_counts["CRITICAL"] > 0:
        overall_health = "CRITICAL"
    elif service_counts["WARNING"] > 0:
        overall_health = "WARNING"
    elif service_counts["UNKNOWN"] > 0 and service_counts["OK"] == 0:
        overall_health = "UNKNOWN"
    else:
        overall_health = "OK"

    return jsonify(
        {
            "total_servers": total_servers,
            "online_servers": online_servers,
            "offline_servers": offline_servers,
            "total_services": len(services),
            "active_alerts": active_alerts_count,
            "overall_health": overall_health,
            "service_counts": service_counts,
            "nagios_version": snapshot["info"].get("version", "4.x"),
            "timestamp": datetime.now(tz=timezone.utc).isoformat(),
        }
    )


@app.route("/api/hosts", methods=["GET"])
def api_hosts():
    """Host availability and network ping status."""
    snapshot = _load_nagios_snapshot()
    ping_services = {
        s["host_name"]: s
        for s in snapshot["services"]
        if "ping" in s["service_name"].lower()
    }
    hosts_payload = []
    for host in snapshot["hosts"]:
        ping = ping_services.get(host["host_name"])
        rta = ping["perf_metrics"].get("rta") if ping else None
        pl = ping["perf_metrics"].get("pl") if ping else None
        hosts_payload.append(
            {
                **host,
                "ping": {
                    "status": ping["status"] if ping else host["status"],
                    "output": ping["plugin_output"] if ping else host["plugin_output"],
                    "rta_ms": rta["value"] if rta else None,
                    "packet_loss_pct": pl["value"] if pl else None,
                    "last_check": ping["last_check"] if ping else host["last_check"],
                },
            }
        )
    return jsonify({"hosts": hosts_payload, "count": len(hosts_payload)})


@app.route("/api/services", methods=["GET"])
def api_services():
    """Detailed status of all Nagios-monitored services."""
    snapshot = _load_nagios_snapshot()
    return jsonify({"services": snapshot["services"], "count": len(snapshot["services"])})


@app.route("/api/metrics/cpu", methods=["GET"])
def api_metrics_cpu():
    """Current CPU utilization and historical Nagios CPU readings."""
    snapshot = _load_nagios_snapshot()
    cpu_metrics = extract_cpu_metrics(snapshot["services"])
    return jsonify(
        {
            "metrics": cpu_metrics,
            "history": list(CPU_HISTORY),
        }
    )


@app.route("/api/metrics/memory", methods=["GET"])
def api_metrics_memory():
    """Current RAM utilization metrics."""
    snapshot = _load_nagios_snapshot()
    return jsonify({"metrics": extract_memory_metrics(snapshot["services"])})


@app.route("/api/metrics/disk", methods=["GET"])
def api_metrics_disk():
    """Current Disk utilization metrics."""
    snapshot = _load_nagios_snapshot()
    return jsonify({"metrics": extract_disk_metrics(snapshot["services"])})


@app.route("/api/alerts", methods=["GET"])
def api_alerts():
    """Active alerts and historical alert/recovery notifications."""
    snapshot = _load_nagios_snapshot()
    alerts = parse_nagios_alerts(NAGIOS_LOG_FILE, snapshot["services"], snapshot["hosts"])
    return jsonify(alerts)


@app.route("/api/infrastructure", methods=["GET"])
def api_infrastructure():
    """Docker containers and monitored/monitoring server metadata."""
    docker_info = get_docker_containers(DOCKER_SOCK_PATH)
    nagios_data: dict[str, Any] = {"available": False}
    try:
        snapshot = _load_nagios_snapshot()
        nagios_data = {
            "available": True,
            "version": snapshot["info"].get("version", "4.x"),
            "program_start": snapshot["program_status"].get("program_start"),
            "hosts": snapshot["hosts"],
        }
    except NagiosDataUnavailableError as exc:
        nagios_data = {"available": False, "error": str(exc)}

    return jsonify(
        {
            "docker": docker_info,
            "nagios": nagios_data,
            "timestamp": datetime.now(tz=timezone.utc).isoformat(),
        }
    )


if __name__ == "__main__":
    port = int(os.getenv("PORT", "5000"))
    app.run(host="0.0.0.0", port=port, debug=False)
