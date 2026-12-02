from contextlib import asynccontextmanager
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from fastapi import FastAPI, Query, Response
from fastapi.middleware.cors import CORSMiddleware
from prometheus_client import CONTENT_TYPE_LATEST, Gauge, generate_latest

from database import (
    get_latest_metric,
    get_latest_per_server,
    get_metric_history,
    init_db,
    insert_metric,
)
from models import MetricPayload

# A server is considered offline if no metrics arrive within 15 seconds.
OFFLINE_THRESHOLD_SECONDS = 15

# Prometheus Gauges exposed at /metrics for Prometheus scraping.
CPU_GAUGE = Gauge(
    "infrapulse_cpu_usage_percent",
    "Current CPU usage percentage",
    ["server_id", "hostname"],
)
RAM_GAUGE = Gauge(
    "infrapulse_ram_usage_percent",
    "Current RAM usage percentage",
    ["server_id", "hostname"],
)
DISK_GAUGE = Gauge(
    "infrapulse_disk_usage_percent",
    "Current Disk usage percentage",
    ["server_id", "hostname"],
)
UPTIME_GAUGE = Gauge(
    "infrapulse_server_uptime_seconds",
    "Current server uptime in seconds",
    ["server_id", "hostname"],
)
SERVER_UP_GAUGE = Gauge(
    "infrapulse_server_up",
    "Server availability status (1 = online, 0 = offline)",
    ["server_id", "hostname"],
)


def compute_server_status(timestamp_str: str) -> str:
    """Return 'online' if the metric was received recently, otherwise 'offline'."""
    last_seen = datetime.fromisoformat(timestamp_str)
    if last_seen.tzinfo is None:
        last_seen = last_seen.replace(tzinfo=timezone.utc)
    age_seconds = (datetime.now(timezone.utc) - last_seen).total_seconds()
    return "online" if age_seconds <= OFFLINE_THRESHOLD_SECONDS else "offline"


def sync_prometheus_gauges() -> None:
    """Refresh Prometheus server availability gauges based on last_seen timestamps."""
    for row in get_latest_per_server():
        labels = {"server_id": row["server_id"], "hostname": row["hostname"]}
        status = compute_server_status(row["timestamp"])
        CPU_GAUGE.labels(**labels).set(row["cpu_usage"])
        RAM_GAUGE.labels(**labels).set(row["ram_usage"])
        DISK_GAUGE.labels(**labels).set(row["disk_usage"])
        UPTIME_GAUGE.labels(**labels).set(row["uptime_seconds"])
        SERVER_UP_GAUGE.labels(**labels).set(1 if status == "online" else 0)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Initialize SQLite tables and load existing metrics into Prometheus gauges on startup."""
    init_db()
    sync_prometheus_gauges()
    yield


app = FastAPI(
    title="InfraPulse API",
    description="Beginner-friendly Server Health Monitoring REST API",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root_health_check() -> Dict[str, str]:
    """Basic root endpoint confirming the API is reachable."""
    return {
        "service": "InfraPulse API",
        "status": "running",
        "version": "1.0.0",
    }


@app.get("/api/health")
def api_health() -> Dict[str, Any]:
    """Detailed backend health check including SQLite connectivity."""
    servers = get_latest_per_server()
    return {
        "status": "healthy",
        "database": "connected",
        "monitored_servers": len(servers),
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


@app.post("/api/metrics", status_code=201)
def receive_metrics(payload: MetricPayload) -> Dict[str, Any]:
    """Receive system metrics from a monitoring agent and save them to SQLite."""
    saved = insert_metric(payload.model_dump())

    labels = {"server_id": saved["server_id"], "hostname": saved["hostname"]}
    CPU_GAUGE.labels(**labels).set(saved["cpu_usage"])
    RAM_GAUGE.labels(**labels).set(saved["ram_usage"])
    DISK_GAUGE.labels(**labels).set(saved["disk_usage"])
    UPTIME_GAUGE.labels(**labels).set(saved["uptime_seconds"])
    SERVER_UP_GAUGE.labels(**labels).set(1)

    saved["status"] = "online"
    return {"message": "Metrics recorded successfully", "data": saved}


@app.get("/api/metrics")
def latest_metrics(
    server_id: Optional[str] = Query(default=None, description="Filter by server_id")
) -> Dict[str, Any]:
    """Return the latest recorded system metrics for a server."""
    row = get_latest_metric(server_id=server_id)
    if not row:
        return {"available": False, "data": None}

    row["status"] = compute_server_status(row["timestamp"])
    return {"available": True, "data": row}


@app.get("/api/metrics/history")
def metrics_history(
    server_id: Optional[str] = Query(default=None, description="Filter by server_id"),
    limit: int = Query(default=30, ge=1, le=200, description="Number of data points"),
) -> Dict[str, Any]:
    """Return historical CPU, RAM, and Disk metrics for graphing."""
    rows = get_metric_history(server_id=server_id, limit=limit)
    return {
        "count": len(rows),
        "data": rows,
    }


@app.get("/api/servers")
def list_servers() -> Dict[str, Any]:
    """List all monitored servers along with their online/offline status."""
    rows = get_latest_per_server()
    servers: List[Dict[str, Any]] = []
    for row in rows:
        servers.append(
            {
                "server_id": row["server_id"],
                "hostname": row["hostname"],
                "os_info": row["os_info"],
                "ip_address": row["ip_address"],
                "status": compute_server_status(row["timestamp"]),
                "last_seen": row["timestamp"],
                "cpu_usage": row["cpu_usage"],
                "ram_usage": row["ram_usage"],
                "disk_usage": row["disk_usage"],
                "uptime_seconds": row["uptime_seconds"],
            }
        )
    return {"count": len(servers), "servers": servers}


@app.get("/metrics")
def prometheus_metrics() -> Response:
    """Expose metrics in Prometheus text exposition format."""
    sync_prometheus_gauges()
    return Response(content=generate_latest(), media_type=CONTENT_TYPE_LATEST)
