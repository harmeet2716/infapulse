output "frontend_url" {
  description = "InfraPulse React Dashboard URL"
  value       = "http://localhost:${var.frontend_port}"
}

output "backend_api_url" {
  description = "InfraPulse FastAPI Swagger Docs URL"
  value       = "http://localhost:${var.backend_port}/docs"
}

output "prometheus_url" {
  description = "Prometheus Web UI URL"
  value       = "http://localhost:${var.prometheus_port}"
}

output "grafana_url" {
  description = "Grafana Dashboard URL (admin / admin)"
  value       = "http://localhost:${var.grafana_port}"
}
