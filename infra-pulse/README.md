# InfraPulse – Server Health Monitoring System

InfraPulse is a beginner-friendly, full-stack DevOps **Server Health Monitoring System** built for college project demonstrations. It collects real-time CPU, RAM, Disk, and Uptime metrics from servers, stores history in SQLite, visualizes live telemetry in a dark neon-green React dashboard, and integrates **Prometheus**, **Grafana**, **Docker**, **Terraform**, and **Ansible**.

---

## 1. Architecture Overview

```mermaid
flowchart LR
    Agent["Python Agent (psutil)<br/>Reads CPU, RAM, Disk, Uptime"] -->|"POST /api/metrics (5s)"| Backend["FastAPI + SQLite<br/>REST API & /metrics"]
    Frontend["React + Vite + Tailwind + Recharts<br/>Dark Dashboard (5s refresh)"] -->|"GET /api/metrics, /history, /servers"| Backend
    Prometheus["Prometheus<br/>Scrapes /metrics (5s)"] -->|"HTTP GET /metrics"| Backend
    Grafana["Grafana<br/>Preconfigured Dashboards"] -->|"PromQL Queries"| Prometheus
    Terraform["Terraform"] -.->|"Provisions Network & Containers"| Backend
    Ansible["Ansible"] -.->|"Validates & Starts Stack"| Backend
```

### How the Technologies Work Together
1. **Python Agent (`agent/agent.py`)**: Uses `psutil` to read CPU, RAM, Disk, and Uptime every 5 seconds and sends JSON to FastAPI via `POST /api/metrics`.
2. **FastAPI Backend (`backend/main.py`)**: Saves metrics in **SQLite** (`backend/database.py`), tracks server Online/Offline status (offline if silent > 15s), serves REST APIs for React, and exposes `/metrics` for Prometheus.
3. **React Frontend (`frontend/`)**: Dark-themed DevOps UI built with Vite, Tailwind CSS, and Recharts. Polls the backend every 5 seconds.
4. **Prometheus (`monitoring/prometheus/prometheus.yml`)**: Scrapes FastAPI's `/metrics` endpoint every 5 seconds and stores time-series data.
5. **Grafana (`monitoring/grafana/`)**: Automatically connects to Prometheus and loads a preconfigured dashboard (`InfraPulse Server Health Dashboard`).
6. **Docker & Docker Compose**: Packages Frontend, Backend, Agent, Prometheus, and Grafana on a shared `infrapulse-net` bridge network.
7. **Terraform (`terraform/`)**: Declaratively creates the Docker network, volumes, images, and containers.
8. **Ansible (`ansible/`)**: Automates dependency checks, directory setup, deployment, and health verification.

---

## 2. Project Structure

```text
infra-pulse/
├── frontend/                  # React + Vite + Tailwind + Recharts dashboard
│   ├── src/
│   │   ├── api/metricsApi.js  # API client for FastAPI endpoints
│   │   ├── components/        # Sidebar, MetricCard, Charts, ServerTable, SystemInfo
│   │   └── App.jsx            # Main dashboard with 5s auto-refresh
│   ├── nginx.conf             # Serves build & proxies /api to backend
│   └── Dockerfile
├── backend/                   # Python FastAPI REST API + SQLite + Prometheus metrics
│   ├── main.py                # FastAPI routes & Prometheus Gauges
│   ├── database.py            # SQLite initialization and queries
│   ├── models.py              # Pydantic request/response schemas
│   ├── requirements.txt
│   └── Dockerfile
├── agent/                     # Lightweight psutil metric collector
│   ├── agent.py
│   ├── requirements.txt
│   └── Dockerfile
├── monitoring/
│   ├── prometheus/
│   │   └── prometheus.yml     # Scrape configuration
│   └── grafana/
│       ├── provisioning/      # Auto-loads Prometheus datasource & dashboard
│       └── dashboards/
│           └── infrapulse-dashboard.json
├── terraform/                 # Local Docker IaC configuration
│   ├── main.tf
│   ├── variables.tf
│   └── outputs.tf
├── ansible/                   # Deployment & teardown playbooks
│   ├── inventory.ini
│   ├── site.yml
│   └── stop.yml
├── docker-compose.yml         # Full 5-service stack
├── Dockerfile                 # Root Dockerfile for standalone backend
└── README.md
```

---

## 3. Running with Docker Compose (Recommended)

Open a terminal inside the `infra-pulse/` directory:

```bash
cd infra-pulse
docker compose up -d --build
```

Check running containers:

```bash
docker compose ps
```

### Access URLs
| Service | URL | Notes |
| --- | --- | --- |
| **React Dashboard** | http://localhost:3000 | Auto-refreshes every 5s |
| **FastAPI Swagger Docs** | http://localhost:8000/docs | Interactive API testing |
| **Prometheus UI** | http://localhost:9090 | Targets & PromQL queries |
| **Grafana Dashboard** | http://localhost:3001 | Login: `admin` / `admin` |

To stop all containers:

```bash
docker compose down
```

---

## 4. Running Locally Without Docker (Dev Mode)

### Terminal 1 – FastAPI Backend
Open terminal in `infra-pulse/backend`:
```bash
cd infra-pulse/backend
python -m venv venv
# Windows PowerShell:
.\venv\Scripts\Activate.ps1
# Linux / macOS:
# source venv/bin/activate

pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### Terminal 2 – Python Monitoring Agent
Open terminal in `infra-pulse/agent`:
```bash
cd infra-pulse/agent
pip install -r requirements.txt
python agent.py
```

### Terminal 3 – React Frontend
Open terminal in `infra-pulse/frontend`:
```bash
cd infra-pulse/frontend
npm install
npm run dev
```
Open **http://localhost:5173** in your browser.

---

## 5. Deploying with Terraform

> Make sure `docker compose down` was run first so ports `3000`, `8000`, `9090`, and `3001` are free.

Open terminal in `infra-pulse/terraform`:
```bash
cd infra-pulse/terraform
terraform init
terraform plan
terraform apply -auto-approve
```

To destroy all Terraform-managed containers and networks:
```bash
terraform destroy -auto-approve
```

---

## 6. Deploying with Ansible (Linux / macOS / WSL)

Open terminal in `infra-pulse/ansible`:
```bash
cd infra-pulse/ansible
ansible-playbook -i inventory.ini site.yml
```

To stop the stack via Ansible:
```bash
ansible-playbook -i inventory.ini stop.yml
```

---

## 7. Testing Every Component

1. **Test Backend Health**:
   ```bash
   curl http://localhost:8000/
   curl http://localhost:8000/api/health
   ```
2. **Test Sending a Metric Manually (`POST /api/metrics`)**:
   ```bash
   curl -X POST http://localhost:8000/api/metrics \
     -H "Content-Type: application/json" \
     -d '{"server_id":"demo-node","hostname":"demo-host","os_info":"Linux 6.8","ip_address":"127.0.0.1","cpu_usage":42.5,"ram_usage":61.0,"ram_used_gb":9.76,"ram_total_gb":16.0,"disk_usage":38.2,"disk_used_gb":95.5,"disk_total_gb":250.0,"uptime_seconds":7200}'
   ```
3. **Test Reading Metrics & Servers**:
   ```bash
   curl http://localhost:8000/api/servers
   curl http://localhost:8000/api/metrics
   curl http://localhost:8000/api/metrics/history
   ```
4. **Test Prometheus Scraping**:
   Open http://localhost:9090/targets and confirm `infrapulse-backend` is **UP**.
5. **Test Offline Detection**:
   Run `docker compose stop agent`, wait 15 seconds, and watch the React dashboard & Grafana flip status from **Online** to **Offline**! Run `docker compose start agent` to bring it back online.

---

## 8. College Project Demonstration Steps

1. **Explain Architecture**: Show the diagram above and explain Agent -> FastAPI -> SQLite/React + Prometheus/Grafana.
2. **Show Running Containers**: Run `docker compose ps` in `infra-pulse/`.
3. **Show Live Dashboard**: Open http://localhost:3000, point out the dark neon-green theme, CPU/RAM/Disk cards, 5-second updates, and historical Recharts graphs.
4. **Demonstrate Multi-Server / Local Agent**: Run `python agent/agent.py` on your laptop while the Docker agent is also running—two servers immediately appear in the **Monitored Servers** table!
5. **Demonstrate Failure Detection**: Stop the agent (`Ctrl+C` or `docker compose stop agent`) and show the status automatically change to **Offline** after 15 seconds.
6. **Show Prometheus & Grafana**: Open http://localhost:9090 (query `infrapulse_cpu_usage_percent`) and http://localhost:3001 (`admin`/`admin`) to display the preconfigured Grafana dashboard.
7. **Show IaC & Automation**: Briefly walk through `terraform/main.tf` and `ansible/site.yml`.

---

## 9. Troubleshooting

- **Port already in use (`3000`, `8000`, `9090`, `3001`)**: Run `docker compose down` or `terraform destroy` before switching deployment modes.
- **Dashboard shows "No servers reporting yet"**: Ensure `agent` is running (`docker compose logs agent`) and wait 5 seconds.
- **Grafana shows "No Data"**: Wait 10–15 seconds for Prometheus to complete its first two 5-second scrapes, then refresh Grafana.
- **`python` not found on Windows**: Use `py agent.py` or activate the virtual environment created with `py -m venv venv`.

---

## 10. Viva Questions & Answers

1. **What is InfraPulse?**  
   InfraPulse is a server health monitoring platform that collects CPU, RAM, Disk, Uptime, and OS metrics every 5 seconds and visualizes them in both a custom React dashboard and Grafana.

2. **Why did you use FastAPI instead of Flask or Django?**  
   FastAPI is fast, lightweight, supports automatic request validation using Pydantic, and generates interactive Swagger API documentation (`/docs`) automatically.

3. **How does the system detect if a server is Online or Offline?**  
   Each metric record stores a UTC timestamp. If the backend has not received a heartbeat from a server for more than 15 seconds, `compute_server_status()` marks it `offline`.

4. **Why use SQLite?**  
   SQLite is serverless, zero-configuration, built into Python (`sqlite3`), and ideal for lightweight local persistence of historical metrics without needing a separate database server.

5. **How does the Python agent read hardware stats?**  
   It uses the `psutil` library (`cpu_percent`, `virtual_memory`, `disk_usage`, `boot_time`), which works cross-platform on Windows, Linux, and macOS.

6. **Why do you have both a React dashboard and Grafana?**  
   The React dashboard provides a custom application UI with server tables and REST integration, while Prometheus + Grafana demonstrates standard industry DevOps observability and time-series querying.

7. **How does Prometheus get metrics from FastAPI?**  
   Prometheus uses a **pull model**: every 5 seconds, it sends an HTTP GET request to `http://backend:8000/metrics`, where `prometheus-client` exposes Gauges like `infrapulse_cpu_usage_percent`.

8. **What is the difference between Prometheus and Grafana?**  
   Prometheus collects and stores time-series metrics; Grafana is the visualization tool that queries Prometheus (using PromQL) and renders graphs and gauges.

9. **How does the React frontend reach the backend inside Docker?**  
   Nginx in the frontend container serves static React files and proxies `/api/*` requests to `http://backend:8000/api/*` over the internal Docker bridge network.

10. **What is the role of Docker Compose?**  
    `docker-compose.yml` defines and orchestrates all 5 services (`frontend`, `backend`, `agent`, `prometheus`, `grafana`), their ports, persistent volumes, and shared network with one command.

11. **Why do we use Terraform if we already have Docker Compose?**  
    Terraform demonstrates **Infrastructure as Code (IaC)** with state management (`terraform plan`, `apply`, `destroy`), allowing infrastructure resources (networks, volumes, containers) to be version-controlled and cleanly recreated.

12. **What is Ansible's role in this project?**  
    Ansible handles **Configuration Management and Automation**: verifying Docker is installed, ensuring config directories exist, starting the stack, and polling `/api/health` until the app is healthy.

13. **What is a Docker volume and why did you use it?**  
    A Docker volume (`infrapulse_db`, `grafana_data`) stores data outside the container lifecycle so SQLite metric history and Grafana settings survive container restarts.

14. **How is the 5-second auto-refresh implemented in React?**  
    Using a `useEffect` hook with `setInterval(..., 5000)` that calls the FastAPI endpoints and cleans up the interval on unmount.

15. **How would you scale InfraPulse for 50 servers in production?**  
    Replace SQLite with PostgreSQL/TimescaleDB, run the Python agent as a `systemd` service on each server pointing to the central FastAPI endpoint, and add authentication (API keys/JWT) on `POST /api/metrics`.
