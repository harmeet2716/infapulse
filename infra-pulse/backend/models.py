from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field


class MetricPayload(BaseModel):
    """Schema for incoming server metrics sent by the monitoring agent."""

    server_id: str = Field(..., example="web-server-01")
    hostname: str = Field(..., example="ubuntu-node-1")
    os_info: str = Field(..., example="Linux 6.8.0 (x86_64)")
    ip_address: str = Field(default="127.0.0.1", example="192.168.1.10")
    cpu_usage: float = Field(..., ge=0.0, le=100.0, example=32.5)
    ram_usage: float = Field(..., ge=0.0, le=100.0, example=58.2)
    ram_used_gb: float = Field(..., ge=0.0, example=9.31)
    ram_total_gb: float = Field(..., gt=0.0, example=16.0)
    disk_usage: float = Field(..., ge=0.0, le=100.0, example=44.8)
    disk_used_gb: float = Field(..., ge=0.0, example=112.0)
    disk_total_gb: float = Field(..., gt=0.0, example=250.0)
    uptime_seconds: float = Field(..., ge=0.0, example=14520.0)


class MetricRecord(MetricPayload):
    """Schema for a stored metric record returned by the API."""

    id: int
    timestamp: datetime
    status: Optional[str] = "online"


class ServerSummary(BaseModel):
    """Schema describing a monitored server and its current online/offline status."""

    server_id: str
    hostname: str
    os_info: str
    ip_address: str
    status: str
    last_seen: datetime
    cpu_usage: float
    ram_usage: float
    disk_usage: float
    uptime_seconds: float
