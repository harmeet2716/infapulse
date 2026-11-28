# Outputs displaying provisioned ServerPulse infrastructure endpoints

output "docker_network_name" {
  description = "Dedicated Docker network connecting all ServerPulse services"
  value       = module.network.network_name
}

output "target_server_container" {
  description = "Target Linux container name"
  value       = module.target_server.container_name
}

output "target_http_url" {
  description = "URL for target Nginx HTTP service"
  value       = "http://localhost:${var.target_http_port}"
}

output "target_ssh_endpoint" {
  description = "SSH endpoint for Ansible configuration of target server"
  value       = "ansible@localhost:${var.target_ssh_port}"
}

output "nagios_server_container" {
  description = "Nagios Core monitoring container name"
  value       = module.nagios_server.container_name
}

output "nagios_web_ui_url" {
  description = "Nagios Core classic Web UI URL"
  value       = "http://localhost:${var.nagios_http_port}/nagios4/"
}

output "nagios_ssh_endpoint" {
  description = "SSH endpoint for Ansible configuration of Nagios server"
  value       = "ansible@localhost:${var.nagios_ssh_port}"
}
