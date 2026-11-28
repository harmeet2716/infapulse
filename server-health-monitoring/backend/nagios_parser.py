"""
Nagios Core status.dat and nagios.log parser for ServerPulse.

Reads real monitoring data written by Nagios Core without fabricating metrics.
"""

from __future__ import annotations

import os
import re
from datetime import datetime, timezone
from typing import Any


HOST_STATE_MAP = {
    0: "OK",       # Nagios host UP
    1: "CRITICAL", # Nagios host DOWN
    2: "UNKNOWN",  # Nagios host UNREACHABLE
}

HOST_LABEL_MAP = {
    0: "UP",
    1: "DOWN",
    2: "UNREACHABLE",
}

SERVICE_STATE_MAP = {
    0: "OK",
    1: "WARNING",
    2: "CRITICAL",
    3: "UNKNOWN",
}

PERF_TOKEN_RE = re.compile(
    r"(?:'([^']+)'|([^\s=]+))=([+-]?[0-9.]+)([a-zA-Z%]*)(?:;([+-]?[0-9.]*))?(?:;([+-]?[0-9.]*))?(?:;([+-]?[0-9.]*))?(?:;([+-]?[0-9.]*))?"
)

LOG_LINE_RE = re.compile(
    r"^\[(\d+)\]\s+(SERVICE|HOST)\s+ALERT:\s+([^;]+);(?:([^;]+);)?(OK|WARNING|CRITICAL|UNKNOWN|UP|DOWN|UNREACHABLE);(SOFT|HARD);(\d+);(.*)$"
)


class NagiosDataUnavailableError(RuntimeError):
    """Raised when Nagios status.dat cannot be accessed or parsed."""


def _iso_from_epoch(epoch: int | str | None) -> str | None:
    if epoch in (None, "", "0", 0):
        return None
    try:
        ts = int(epoch)
        if ts <= 0:
            return None
        return datetime.fromtimestamp(ts, tz=timezone.utc).isoformat()
    except (ValueError, TypeError):
        return None


def parse_perfdata(perfdata: str) -> dict[str, dict[str, Any]]:
    """Parse Nagios performance data string into structured metric dictionaries."""
    metrics: dict[str, dict[str, Any]] = {}
    if not perfdata:
        return metrics

    for match in PERF_TOKEN_RE.finditer(perfdata):
        label = (match.group(1) or match.group(2) or "").strip()
        if not label:
            continue
        value = float(match.group(3))
        unit = match.group(4) or ""
        warn = float(match.group(5)) if match.group(5) not in (None, "") else None
        crit = float(match.group(6)) if match.group(6) not in (None, "") else None
        min_val = float(match.group(7)) if match.group(7) not in (None, "") else None
        max_val = float(match.group(8)) if match.group(8) not in (None, "") else None

        metrics[label] = {
            "value": value,
            "unit": unit,
            "warn": warn,
            "crit": crit,
            "min": min_val,
            "max": max_val,
        }
    return metrics


def _convert_to_mb(value: float, unit: str) -> float:
    u = unit.upper()
    if u == "KB":
        return round(value / 1024.0, 2)
    if u in ("MB", ""):
        return round(value, 2)
    if u == "GB":
        return round(value * 1024.0, 2)
    if u == "TB":
        return round(value * 1024.0 * 1024.0, 2)
    if u == "B":
        return round(value / (1024.0 * 1024.0), 2)
    return round(value, 2)


def parse_status_dat(status_file_path: str) -> dict[str, Any]:
    """Parse Nagios status.dat into info, programstatus, hosts, and services."""
    if not os.path.exists(status_file_path):
        raise NagiosDataUnavailableError(
            f"Nagios status file not found at '{status_file_path}'. Ensure Nagios is running and volume is mounted."
        )

    try:
        with open(status_file_path, "r", encoding="utf-8", errors="replace") as fh:
            lines = fh.readlines()
    except OSError as exc:
        raise NagiosDataUnavailableError(
            f"Unable to read Nagios status file '{status_file_path}': {exc}"
        ) from exc

    info: dict[str, str] = {}
    program_status: dict[str, str] = {}
    hosts: list[dict[str, Any]] = []
    services: list[dict[str, Any]] = []

    current_type: str | None = None
    current_block: dict[str, str] = {}

    for raw_line in lines:
        line = raw_line.strip()
        if not line or line.startswith("#"):
            continue

        if line.endswith("{"):
            current_type = line[:-1].strip()
            current_block = {}
            continue

        if line == "}":
            if current_type == "info":
                info = current_block
            elif current_type == "programstatus":
                program_status = current_block
            elif current_type == "hoststatus":
                hosts.append(_normalize_host(current_block))
            elif current_type == "servicestatus":
                services.append(_normalize_service(current_block))
            current_type = None
            current_block = {}
            continue

        if current_type and "=" in line:
            key, value = line.split("=", 1)
            current_block[key.strip()] = value.strip()

    if not hosts and not services and not program_status:
        raise NagiosDataUnavailableError(
            f"Nagios status file '{status_file_path}' contains no parsed Nagios status blocks yet."
        )

    return {
        "info": info,
        "program_status": program_status,
        "hosts": hosts,
        "services": services,
    }


def _normalize_host(raw: dict[str, str]) -> dict[str, Any]:
    state_code = int(raw.get("current_state", "2"))
    perf = parse_perfdata(raw.get("performance_data", ""))
    return {
        "host_name": raw.get("host_name", "unknown"),
        "state_code": state_code,
        "status": HOST_STATE_MAP.get(state_code, "UNKNOWN"),
        "host_state": HOST_LABEL_MAP.get(state_code, "UNREACHABLE"),
        "plugin_output": raw.get("plugin_output", ""),
        "performance_data": raw.get("performance_data", ""),
        "perf_metrics": perf,
        "last_check": _iso_from_epoch(raw.get("last_check")),
        "last_check_epoch": int(raw.get("last_check", "0") or 0),
        "last_state_change": _iso_from_epoch(raw.get("last_state_change")),
        "current_attempt": int(raw.get("current_attempt", "0") or 0),
        "max_attempts": int(raw.get("max_attempts", "0") or 0),
    }


def _normalize_service(raw: dict[str, str]) -> dict[str, Any]:
    state_code = int(raw.get("current_state", "3"))
    perf = parse_perfdata(raw.get("performance_data", ""))
    return {
        "host_name": raw.get("host_name", "unknown"),
        "service_name": raw.get("service_description", "unknown"),
        "state_code": state_code,
        "status": SERVICE_STATE_MAP.get(state_code, "UNKNOWN"),
        "plugin_output": raw.get("plugin_output", ""),
        "performance_data": raw.get("performance_data", ""),
        "perf_metrics": perf,
        "last_check": _iso_from_epoch(raw.get("last_check")),
        "last_check_epoch": int(raw.get("last_check", "0") or 0),
        "last_state_change": _iso_from_epoch(raw.get("last_state_change")),
        "current_attempt": int(raw.get("current_attempt", "0") or 0),
        "max_attempts": int(raw.get("max_attempts", "0") or 0),
    }


def extract_cpu_metrics(services: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Extract CPU metrics from Nagios CPU service checks."""
    results = []
    for svc in services:
        if "cpu" not in svc["service_name"].lower():
            continue
        perf = svc["perf_metrics"]
        cpu_entry = perf.get("cpu_used") or perf.get("load1")
        load_entry = perf.get("load1")
        results.append(
            {
                "host_name": svc["host_name"],
                "service_name": svc["service_name"],
                "status": svc["status"],
                "utilization_pct": cpu_entry["value"] if cpu_entry else None,
                "warn_threshold": cpu_entry["warn"] if cpu_entry else 75.0,
                "crit_threshold": cpu_entry["crit"] if cpu_entry else 90.0,
                "load_1m": load_entry["value"] if load_entry else None,
                "plugin_output": svc["plugin_output"],
                "last_check": svc["last_check"],
                "last_check_epoch": svc["last_check_epoch"],
            }
        )
    return results


def extract_memory_metrics(services: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Extract RAM metrics from Nagios Memory service checks."""
    results = []
    for svc in services:
        if "memory" not in svc["service_name"].lower() and "mem" not in svc["service_name"].lower():
            continue
        perf = svc["perf_metrics"]
        mem_pct = perf.get("mem_used")
        used_mb = perf.get("used_mb")
        total_mb = perf.get("total_mb")
        avail_mb = perf.get("avail_mb")
        results.append(
            {
                "host_name": svc["host_name"],
                "service_name": svc["service_name"],
                "status": svc["status"],
                "utilization_pct": mem_pct["value"] if mem_pct else None,
                "warn_threshold": mem_pct["warn"] if mem_pct else 80.0,
                "crit_threshold": mem_pct["crit"] if mem_pct else 90.0,
                "total_mb": _convert_to_mb(total_mb["value"], total_mb["unit"]) if total_mb else None,
                "used_mb": _convert_to_mb(used_mb["value"], used_mb["unit"]) if used_mb else None,
                "available_mb": _convert_to_mb(avail_mb["value"], avail_mb["unit"]) if avail_mb else None,
                "plugin_output": svc["plugin_output"],
                "last_check": svc["last_check"],
            }
        )
    return results


def extract_disk_metrics(services: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Extract Disk metrics from Nagios check_disk perfdata."""
    results = []
    for svc in services:
        if "disk" not in svc["service_name"].lower():
            continue
        perf = svc["perf_metrics"]
        mount_entry = perf.get("/") or next(iter(perf.values()), None)
        total_mb = used_mb = free_mb = used_pct = warn_pct = crit_pct = None
        if mount_entry and mount_entry.get("max"):
            total_mb = _convert_to_mb(mount_entry["max"], mount_entry["unit"])
            used_mb = _convert_to_mb(mount_entry["value"], mount_entry["unit"])
            free_mb = round(max(total_mb - used_mb, 0.0), 2)
            used_pct = round((used_mb / total_mb) * 100.0, 1) if total_mb > 0 else None
            if mount_entry.get("warn") is not None and total_mb > 0:
                warn_pct = round((_convert_to_mb(mount_entry["warn"], mount_entry["unit"]) / total_mb) * 100.0, 1)
            if mount_entry.get("crit") is not None and total_mb > 0:
                crit_pct = round((_convert_to_mb(mount_entry["crit"], mount_entry["unit"]) / total_mb) * 100.0, 1)

        results.append(
            {
                "host_name": svc["host_name"],
                "service_name": svc["service_name"],
                "mount": "/",
                "status": svc["status"],
                "total_mb": total_mb,
                "used_mb": used_mb,
                "free_mb": free_mb,
                "utilization_pct": used_pct,
                "warn_threshold": warn_pct or 80.0,
                "crit_threshold": crit_pct or 90.0,
                "plugin_output": svc["plugin_output"],
                "last_check": svc["last_check"],
            }
        )
    return results


def parse_nagios_alerts(log_file_path: str, services: list[dict[str, Any]], hosts: list[dict[str, Any]], limit: int = 50) -> dict[str, Any]:
    """Read historical alerts and recovery events from nagios.log plus current active issues."""
    history: list[dict[str, Any]] = []
    log_available = os.path.exists(log_file_path)

    if log_available:
        try:
            with open(log_file_path, "r", encoding="utf-8", errors="replace") as fh:
                for line in fh:
                    match = LOG_LINE_RE.match(line.strip())
                    if not match:
                        continue
                    epoch = int(match.group(1))
                    target_type = match.group(2)
                    host_name = match.group(3).strip()
                    service_name = match.group(4).strip() if match.group(4) else "Host Reachability"
                    state = match.group(5)
                    state_type = match.group(6)
                    attempt = int(match.group(7))
                    message = match.group(8).strip()

                    if state in ("OK", "UP"):
                        severity = "RECOVERY"
                        event_type = "RECOVERY"
                    elif state == "WARNING":
                        severity = "WARNING"
                        event_type = "ALERT"
                    elif state in ("CRITICAL", "DOWN"):
                        severity = "CRITICAL"
                        event_type = "ALERT"
                    else:
                        severity = "UNKNOWN"
                        event_type = "ALERT"

                    history.append(
                        {
                            "timestamp": _iso_from_epoch(epoch),
                            "epoch": epoch,
                            "target_type": target_type,
                            "host_name": host_name,
                            "service_name": service_name,
                            "state": state,
                            "severity": severity,
                            "event_type": event_type,
                            "state_type": state_type,
                            "attempt": attempt,
                            "message": message,
                        }
                    )
        except OSError:
            log_available = False

    history.sort(key=lambda item: item["epoch"], reverse=True)

    active_alerts: list[dict[str, Any]] = []
    for host in hosts:
        if host["status"] != "OK":
            active_alerts.append(
                {
                    "target_type": "HOST",
                    "host_name": host["host_name"],
                    "service_name": "Host Reachability",
                    "severity": host["status"],
                    "message": host["plugin_output"],
                    "timestamp": host["last_state_change"] or host["last_check"],
                }
            )
    for svc in services:
        if svc["status"] != "OK":
            active_alerts.append(
                {
                    "target_type": "SERVICE",
                    "host_name": svc["host_name"],
                    "service_name": svc["service_name"],
                    "severity": svc["status"],
                    "message": svc["plugin_output"],
                    "timestamp": svc["last_state_change"] or svc["last_check"],
                }
            )

    return {
        "log_available": log_available,
        "active_alerts": active_alerts,
        "history": history[:limit],
    }
