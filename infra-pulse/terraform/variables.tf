variable "network_name" {
  description = "Name of the Docker bridge network connecting all InfraPulse services"
  type        = string
  default     = "infrapulse-tf-net"
}

variable "backend_port" {
  description = "Host port for the FastAPI backend"
  type        = number
  default     = 8000
}

variable "frontend_port" {
  description = "Host port for the React dashboard"
  type        = number
  default     = 3000
}

variable "prometheus_port" {
  description = "Host port for Prometheus"
  type        = number
  default     = 9090
}

variable "grafana_port" {
  description = "Host port for Grafana"
  type        = number
  default     = 3001
}
