terraform {
  required_version = ">= 1.5.0"

  required_providers {
    docker = {
      source  = "kreuzwerker/docker"
      version = "~> 3.0"
    }
  }
}

# Connect Terraform to the local Docker daemon.
provider "docker" {}

# 1. Create an isolated Docker bridge network so containers can communicate by name.
resource "docker_network" "infrapulse_net" {
  name   = var.network_name
  driver = "bridge"
}

# 2. Persistent Docker volumes for SQLite metrics and Grafana state.
resource "docker_volume" "infrapulse_db" {
  name = "infrapulse_tf_db"
}

resource "docker_volume" "grafana_data" {
  name = "infrapulse_tf_grafana_data"
}

# 3. Build local Docker images for Backend, Frontend, and Agent.
resource "docker_image" "backend" {
  name = "infrapulse-backend:tf"
  build {
    context = abspath("${path.module}/../backend")
  }
}

resource "docker_image" "frontend" {
  name = "infrapulse-frontend:tf"
  build {
    context = abspath("${path.module}/../frontend")
  }
}

resource "docker_image" "agent" {
  name = "infrapulse-agent:tf"
  build {
    context = abspath("${path.module}/../agent")
  }
}

# Pull official Prometheus and Grafana images.
resource "docker_image" "prometheus" {
  name         = "prom/prometheus:v2.55.1"
  keep_locally = true
}

resource "docker_image" "grafana" {
  name         = "grafana/grafana:11.3.1"
  keep_locally = true
}

# 4. Deploy Backend container (FastAPI + SQLite).
resource "docker_container" "backend" {
  name    = "infrapulse-backend-tf"
  image   = docker_image.backend.image_id
  restart = "unless-stopped"

  env = [
    "DB_PATH=/app/data/infrapulse.db"
  ]

  ports {
    internal = 8000
    external = var.backend_port
  }

  volumes {
    volume_name    = docker_volume.infrapulse_db.name
    container_path = "/app/data"
  }

  networks_advanced {
    name    = docker_network.infrapulse_net.name
    aliases = ["backend"]
  }
}

# 5. Deploy Frontend container (React + Nginx).
resource "docker_container" "frontend" {
  name       = "infrapulse-frontend-tf"
  image      = docker_image.frontend.image_id
  restart    = "unless-stopped"
  depends_on = [docker_container.backend]

  ports {
    internal = 80
    external = var.frontend_port
  }

  networks_advanced {
    name    = docker_network.infrapulse_net.name
    aliases = ["frontend"]
  }
}

# 6. Deploy Python Monitoring Agent container.
resource "docker_container" "agent" {
  name       = "infrapulse-agent-tf"
  image      = docker_image.agent.image_id
  restart    = "unless-stopped"
  depends_on = [docker_container.backend]

  env = [
    "BACKEND_URL=http://backend:8000/api/metrics",
    "SERVER_ID=infrapulse-tf-node",
    "INTERVAL_SECONDS=5"
  ]

  networks_advanced {
    name    = docker_network.infrapulse_net.name
    aliases = ["agent"]
  }
}

# 7. Deploy Prometheus container.
resource "docker_container" "prometheus" {
  name       = "infrapulse-prometheus-tf"
  image      = docker_image.prometheus.image_id
  restart    = "unless-stopped"
  depends_on = [docker_container.backend]

  ports {
    internal = 9090
    external = var.prometheus_port
  }

  volumes {
    host_path      = abspath("${path.module}/../monitoring/prometheus/prometheus.yml")
    container_path = "/etc/prometheus/prometheus.yml"
    read_only      = true
  }

  networks_advanced {
    name    = docker_network.infrapulse_net.name
    aliases = ["prometheus"]
  }
}

# 8. Deploy Grafana container with preconfigured datasource and dashboard.
resource "docker_container" "grafana" {
  name       = "infrapulse-grafana-tf"
  image      = docker_image.grafana.image_id
  restart    = "unless-stopped"
  depends_on = [docker_container.prometheus]

  env = [
    "GF_SECURITY_ADMIN_USER=admin",
    "GF_SECURITY_ADMIN_PASSWORD=admin",
    "GF_USERS_ALLOW_SIGN_UP=false",
    "GF_DASHBOARDS_DEFAULT_HOME_DASHBOARD_PATH=/var/lib/grafana/dashboards/infrapulse-dashboard.json"
  ]

  ports {
    internal = 3000
    external = var.grafana_port
  }

  volumes {
    host_path      = abspath("${path.module}/../monitoring/grafana/provisioning")
    container_path = "/etc/grafana/provisioning"
    read_only      = true
  }

  volumes {
    host_path      = abspath("${path.module}/../monitoring/grafana/dashboards")
    container_path = "/var/lib/grafana/dashboards"
    read_only      = true
  }

  volumes {
    volume_name    = docker_volume.grafana_data.name
    container_path = "/var/lib/grafana"
  }

  networks_advanced {
    name    = docker_network.infrapulse_net.name
    aliases = ["grafana"]
  }
}
