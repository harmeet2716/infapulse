"""Unit tests for Nagios status.dat/nagios.log parser and Flask API endpoints."""

from __future__ import annotations

import os
import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import app as flask_app  # noqa: E402
from nagios_parser import (  # noqa: E402
    NagiosDataUnavailableError,
    extract_cpu_metrics,
    extract_disk_metrics,
    extract_memory_metrics,
    parse_nagios_alerts,
    parse_status_dat,
)


SAMPLE_STATUS_DAT = """
info {
    created=1700000100
    version=4.4.6
}

programstatus {
    nagios_pid=120
    program_start=1700000000
}

hoststatus {
    host_name=serverpulse-target
    current_state=0
    plugin_output=PING OK - Packet loss = 0%, RTA = 0.08 ms
    performance_data=rta=0.080ms;100.000;500.000;0.000 pl=0%;20;60;0
    last_check=1700000090
    last_state_change=1700000000
    current_attempt=1
    max_attempts=3
}

servicestatus {
    host_name=serverpulse-target
    service_description=PING
    current_state=0
    plugin_output=PING OK - Packet loss = 0%, RTA = 0.09 ms
    performance_data=rta=0.090ms;100.000;500.000;0.000 pl=0%;20;60;0
    last_check=1700000090
    last_state_change=1700000000
    current_attempt=1
    max_attempts=2
}

servicestatus {
    host_name=serverpulse-target
    service_description=CPU Utilization
    current_state=0
    plugin_output=CPU OK - 6.5% used (load: 0.14, cores: 8)
    performance_data=cpu_used=6.5%;75;90;0;100 load1=0.14
    last_check=1700000090
    last_state_change=1700000000
    current_attempt=1
    max_attempts=2
}

servicestatus {
    host_name=serverpulse-target
    service_description=Memory Utilization
    current_state=1
    plugin_output=MEMORY WARNING - 82.0% used (6560MB / 8000MB, 1440MB available)
    performance_data=mem_used=82.0%;80;90;0;100 used_mb=6560MB total_mb=8000MB avail_mb=1440MB
    last_check=1700000090
    last_state_change=1700000050
    current_attempt=2
    max_attempts=2
}

servicestatus {
    host_name=serverpulse-target
    service_description=Disk Utilization
    current_state=0
    plugin_output=DISK OK - free space: / 180000 MB (85% inode=99%);
    performance_data=/=32000MB;169600;190800;0;212000
    last_check=1700000090
    last_state_change=1700000000
    current_attempt=1
    max_attempts=2
}

servicestatus {
    host_name=serverpulse-target
    service_description=HTTP Service
    current_state=2
    plugin_output=connect to address serverpulse-target and port 80: Connection refused
    performance_data=
    last_check=1700000095
    last_state_change=1700000080
    current_attempt=2
    max_attempts=2
}

servicestatus {
    host_name=serverpulse-target
    service_description=SSH Service
    current_state=0
    plugin_output=SSH OK - OpenSSH_8.9p1 Ubuntu-3ubuntu0.10 (protocol 2.0)
    performance_data=time=0.012s;;;0.000;10.000
    last_check=1700000090
    last_state_change=1700000000
    current_attempt=1
    max_attempts=2
}
"""

SAMPLE_NAGIOS_LOG = """
[1700000050] SERVICE ALERT: serverpulse-target;Memory Utilization;WARNING;HARD;2;MEMORY WARNING - 82.0% used
[1700000080] SERVICE ALERT: serverpulse-target;HTTP Service;CRITICAL;HARD;2;Connection refused
[1700000099] SERVICE ALERT: serverpulse-target;HTTP Service;OK;HARD;1;HTTP OK: HTTP/1.1 200 OK
"""


def test_parse_status_and_metrics(tmp_path):
    status_file = tmp_path / "status.dat"
    status_file.write_text(SAMPLE_STATUS_DAT, encoding="utf-8")

    parsed = parse_status_dat(str(status_file))
    assert parsed["info"]["version"] == "4.4.6"
    assert len(parsed["hosts"]) == 1
    assert parsed["hosts"][0]["status"] == "OK"
    assert len(parsed["services"]) == 6

    cpu = extract_cpu_metrics(parsed["services"])
    assert cpu[0]["utilization_pct"] == 6.5
    assert cpu[0]["load_1m"] == 0.14

    mem = extract_memory_metrics(parsed["services"])
    assert mem[0]["status"] == "WARNING"
    assert mem[0]["total_mb"] == 8000.0
    assert mem[0]["used_mb"] == 6560.0
    assert mem[0]["available_mb"] == 1440.0

    disk = extract_disk_metrics(parsed["services"])
    assert disk[0]["total_mb"] == 212000.0
    assert disk[0]["used_mb"] == 32000.0
    assert disk[0]["free_mb"] == 180000.0


def test_parse_alerts(tmp_path):
    status_file = tmp_path / "status.dat"
    log_file = tmp_path / "nagios.log"
    status_file.write_text(SAMPLE_STATUS_DAT, encoding="utf-8")
    log_file.write_text(SAMPLE_NAGIOS_LOG, encoding="utf-8")

    parsed = parse_status_dat(str(status_file))
    alerts = parse_nagios_alerts(str(log_file), parsed["services"], parsed["hosts"])

    assert len(alerts["active_alerts"]) == 2
    assert alerts["history"][0]["severity"] == "RECOVERY"
    assert alerts["history"][1]["severity"] == "CRITICAL"


def test_missing_status_file_raises(tmp_path):
    with pytest.raises(NagiosDataUnavailableError):
        parse_status_dat(str(tmp_path / "missing.dat"))


def test_flask_endpoints(tmp_path, monkeypatch):
    status_file = tmp_path / "status.dat"
    log_file = tmp_path / "nagios.log"
    status_file.write_text(SAMPLE_STATUS_DAT, encoding="utf-8")
    log_file.write_text(SAMPLE_NAGIOS_LOG, encoding="utf-8")

    monkeypatch.setattr(flask_app, "NAGIOS_STATUS_FILE", str(status_file))
    monkeypatch.setattr(flask_app, "NAGIOS_LOG_FILE", str(log_file))
    flask_app.CPU_HISTORY.clear()

    client = flask_app.app.test_client()

    summary = client.get("/api/summary")
    assert summary.status_code == 200
    assert summary.get_json()["overall_health"] == "CRITICAL"
    assert summary.get_json()["active_alerts"] == 2

    assert client.get("/api/hosts").status_code == 200
    assert client.get("/api/services").status_code == 200
    assert client.get("/api/metrics/cpu").get_json()["history"][0]["utilization_pct"] == 6.5
    assert client.get("/api/metrics/memory").get_json()["metrics"][0]["utilization_pct"] == 82.0
    assert client.get("/api/metrics/disk").get_json()["metrics"][0]["free_mb"] == 180000.0
    assert client.get("/api/alerts").status_code == 200


def test_flask_returns_503_when_nagios_missing(tmp_path, monkeypatch):
    monkeypatch.setattr(flask_app, "NAGIOS_STATUS_FILE", str(tmp_path / "missing.dat"))
    client = flask_app.app.test_client()
    resp = client.get("/api/summary")
    assert resp.status_code == 503
    assert resp.get_json()["status"] == "unavailable"
