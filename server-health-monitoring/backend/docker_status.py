"""
Lightweight Docker Engine socket client for ServerPulse.

Queries /var/run/docker.sock over a Unix domain socket to report live
container status, names, images, and uptime without external dependencies.
"""

from __future__ import annotations

import http.client
import json
import os
import socket
from datetime import datetime, timezone
from typing import Any


class _UnixSocketHTTPConnection(http.client.HTTPConnection):
    def __init__(self, socket_path: str, timeout: int = 3) -> None:
        super().__init__("localhost", timeout=timeout)
        self.socket_path = socket_path

    def connect(self) -> None:
        sock = socket.socket(socket.AF_UNIX, socket.SOCK_STREAM)
        sock.settimeout(self.timeout)
        sock.connect(self.socket_path)
        self.sock = sock


def _format_uptime(created_epoch: int | None) -> str | None:
    if not created_epoch:
        return None
    delta = max(int(datetime.now(tz=timezone.utc).timestamp()) - created_epoch, 0)
    days, rem = divmod(delta, 86400)
    hours, rem = divmod(rem, 3600)
    minutes, seconds = divmod(rem, 60)
    if days > 0:
        return f"{days}d {hours}h {minutes}m"
    if hours > 0:
        return f"{hours}h {minutes}m {seconds}s"
    if minutes > 0:
        return f"{minutes}m {seconds}s"
    return f"{seconds}s"


def get_docker_containers(socket_path: str = "/var/run/docker.sock") -> dict[str, Any]:
    """Return real Docker container statuses from the mounted Docker socket."""
    if not hasattr(socket, "AF_UNIX") or not os.path.exists(socket_path):
        return {
            "available": False,
            "containers": [],
            "message": f"Docker socket not available at '{socket_path}'.",
        }

    conn: _UnixSocketHTTPConnection | None = None
    try:
        conn = _UnixSocketHTTPConnection(socket_path, timeout=3)
        conn.request("GET", "/containers/json?all=1")
        resp = conn.getresponse()
        body = resp.read().decode("utf-8", errors="replace")
        if resp.status != 200:
            return {
                "available": False,
                "containers": [],
                "message": f"Docker API returned HTTP {resp.status}",
            }
        raw_list = json.loads(body)
        containers = []
        for item in raw_list:
            names = [n.lstrip("/") for n in item.get("Names", [])]
            name = names[0] if names else item.get("Id", "")[:12]
            if "serverpulse" not in name.lower():
                continue
            created = item.get("Created")
            containers.append(
                {
                    "id": item.get("Id", "")[:12],
                    "name": name,
                    "image": item.get("Image", ""),
                    "state": item.get("State", "unknown"),
                    "status": item.get("Status", ""),
                    "uptime": _format_uptime(created) if item.get("State") == "running" else "stopped",
                }
            )
        containers.sort(key=lambda c: c["name"])
        return {
            "available": True,
            "containers": containers,
            "message": "Connected to Docker Engine socket",
        }
    except Exception as exc:
        return {
            "available": False,
            "containers": [],
            "message": f"Unable to query Docker socket: {exc}",
        }
    finally:
        if conn is not None:
            conn.close()
