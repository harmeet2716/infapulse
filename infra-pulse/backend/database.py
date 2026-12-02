import os
import sqlite3
from contextlib import contextmanager
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

DB_PATH = os.getenv("DB_PATH", os.path.join(os.path.dirname(__file__), "infrapulse.db"))


def init_db() -> None:
    """Create the SQLite tables if they do not already exist."""
    db_dir = os.path.dirname(DB_PATH)
    if db_dir:
        os.makedirs(db_dir, exist_ok=True)

    with get_connection() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS metrics (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                server_id TEXT NOT NULL,
                hostname TEXT NOT NULL,
                os_info TEXT NOT NULL,
                ip_address TEXT NOT NULL,
                cpu_usage REAL NOT NULL,
                ram_usage REAL NOT NULL,
                ram_used_gb REAL NOT NULL,
                ram_total_gb REAL NOT NULL,
                disk_usage REAL NOT NULL,
                disk_used_gb REAL NOT NULL,
                disk_total_gb REAL NOT NULL,
                uptime_seconds REAL NOT NULL,
                timestamp TEXT NOT NULL
            )
            """
        )
        conn.execute(
            """
            CREATE INDEX IF NOT EXISTS idx_metrics_server_time
            ON metrics (server_id, timestamp DESC)
            """
        )
        conn.commit()


@contextmanager
def get_connection():
    """Yield a SQLite connection configured to return dictionary-like rows."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
    finally:
        conn.close()


def insert_metric(data: Dict[str, Any]) -> Dict[str, Any]:
    """Insert a new metric snapshot into SQLite and return the saved row."""
    now_iso = datetime.now(timezone.utc).isoformat()
    with get_connection() as conn:
        cursor = conn.execute(
            """
            INSERT INTO metrics (
                server_id, hostname, os_info, ip_address,
                cpu_usage, ram_usage, ram_used_gb, ram_total_gb,
                disk_usage, disk_used_gb, disk_total_gb, uptime_seconds, timestamp
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                data["server_id"],
                data["hostname"],
                data["os_info"],
                data["ip_address"],
                data["cpu_usage"],
                data["ram_usage"],
                data["ram_used_gb"],
                data["ram_total_gb"],
                data["disk_usage"],
                data["disk_used_gb"],
                data["disk_total_gb"],
                data["uptime_seconds"],
                now_iso,
            ),
        )
        conn.commit()
        row = conn.execute(
            "SELECT * FROM metrics WHERE id = ?", (cursor.lastrowid,)
        ).fetchone()
        return dict(row)


def get_latest_metric(server_id: Optional[str] = None) -> Optional[Dict[str, Any]]:
    """Fetch the most recent metric for a specific server or across all servers."""
    with get_connection() as conn:
        if server_id:
            row = conn.execute(
                "SELECT * FROM metrics WHERE server_id = ? ORDER BY id DESC LIMIT 1",
                (server_id,),
            ).fetchone()
        else:
            row = conn.execute(
                "SELECT * FROM metrics ORDER BY id DESC LIMIT 1"
            ).fetchone()
        return dict(row) if row else None


def get_metric_history(
    server_id: Optional[str] = None, limit: int = 30
) -> List[Dict[str, Any]]:
    """Fetch recent metric history in chronological order for charting."""
    with get_connection() as conn:
        if server_id:
            rows = conn.execute(
                """
                SELECT * FROM metrics
                WHERE server_id = ?
                ORDER BY id DESC
                LIMIT ?
                """,
                (server_id, limit),
            ).fetchall()
        else:
            latest = get_latest_metric()
            if not latest:
                return []
            rows = conn.execute(
                """
                SELECT * FROM metrics
                WHERE server_id = ?
                ORDER BY id DESC
                LIMIT ?
                """,
                (latest["server_id"], limit),
            ).fetchall()
        return [dict(r) for r in reversed(rows)]


def get_latest_per_server() -> List[Dict[str, Any]]:
    """Fetch the latest metric row for every monitored server."""
    with get_connection() as conn:
        rows = conn.execute(
            """
            SELECT m.*
            FROM metrics m
            INNER JOIN (
                SELECT server_id, MAX(id) AS max_id
                FROM metrics
                GROUP BY server_id
            ) latest ON m.id = latest.max_id
            ORDER BY m.server_id ASC
            """
        ).fetchall()
        return [dict(r) for r in rows]
