import os
import platform
import socket
import time

import psutil
import requests

BACKEND_URL = os.getenv("BACKEND_URL", "http://localhost:8000/api/metrics")
SERVER_ID = os.getenv("SERVER_ID", socket.gethostname())
INTERVAL_SECONDS = int(os.getenv("INTERVAL_SECONDS", "5"))


def get_local_ip() -> str:
    """Resolve the primary local IP address without failing if offline."""
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as sock:
            sock.connect(("8.8.8.8", 80))
            return sock.getsockname()[0]
    except OSError:
        return "127.0.0.1"


def collect_metrics() -> dict:
    """Read real-time CPU, RAM, Disk, Uptime, and OS details using psutil."""
    cpu_usage = psutil.cpu_percent(interval=1)
    memory = psutil.virtual_memory()

    # Cross-platform root path ('/' on Linux/macOS, 'C:\\' on Windows).
    disk_root = os.path.abspath(os.sep)
    disk = psutil.disk_usage(disk_root)

    uptime_seconds = max(0.0, time.time() - psutil.boot_time())
    bytes_per_gb = 1024**3

    return {
        "server_id": SERVER_ID,
        "hostname": socket.gethostname(),
        "os_info": f"{platform.system()} {platform.release()} ({platform.machine()})",
        "ip_address": get_local_ip(),
        "cpu_usage": round(cpu_usage, 2),
        "ram_usage": round(memory.percent, 2),
        "ram_used_gb": round(memory.used / bytes_per_gb, 2),
        "ram_total_gb": round(memory.total / bytes_per_gb, 2),
        "disk_usage": round(disk.percent, 2),
        "disk_used_gb": round(disk.used / bytes_per_gb, 2),
        "disk_total_gb": round(disk.total / bytes_per_gb, 2),
        "uptime_seconds": round(uptime_seconds, 2),
    }


def main() -> None:
    """Continuously collect and send system metrics every INTERVAL_SECONDS."""
    print(f"[InfraPulse Agent] Starting monitoring for server_id='{SERVER_ID}'")
    print(f"[InfraPulse Agent] Sending metrics to: {BACKEND_URL} every {INTERVAL_SECONDS}s")

    while True:
        start_time = time.time()
        payload = collect_metrics()

        try:
            response = requests.post(BACKEND_URL, json=payload, timeout=5)
            response.raise_for_status()
            print(
                f"[OK] CPU: {payload['cpu_usage']}% | "
                f"RAM: {payload['ram_usage']}% | "
                f"Disk: {payload['disk_usage']}% | "
                f"Server: {payload['server_id']}"
            )
        except requests.RequestException as exc:
            print(f"[WARN] Could not reach backend ({BACKEND_URL}): {exc}")

        elapsed = time.time() - start_time
        sleep_time = max(1.0, INTERVAL_SECONDS - elapsed)
        time.sleep(sleep_time)


if __name__ == "__main__":
    main()
