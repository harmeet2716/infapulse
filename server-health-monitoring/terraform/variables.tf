# Input Variables for ServerPulse Terraform Infrastructure

variable "docker_host" {
  description = "Docker daemon socket/pipe URI (default works on Linux/WSL2 and Docker Desktop)"
  type        = string
  default     = "unix:///var/run/docker.sock"
}

variable "network_name" {
  description = "Name of the dedicated Docker bridge network for ServerPulse"
  type        = string
  default     = "serverpulse-net"
}

variable "target_container_name" {
  description = "Container name and hostname for the monitored target Linux server"
  type        = string
  default     = "serverpulse-target"
}

variable "nagios_container_name" {
  description = "Container name and hostname for the Nagios Core monitoring server"
  type        = string
  default     = "serverpulse-nagios"
}

variable "target_ssh_port" {
  description = "Host port mapped to target server SSH (used by Ansible)"
  type        = number
  default     = 2222
}

variable "target_http_port" {
  description = "Host port mapped to target server Nginx HTTP"
  type        = number
  default     = 8081
}

variable "nagios_ssh_port" {
  description = "Host port mapped to Nagios server SSH (used by Ansible)"
  type        = number
  default     = 2221
}

variable "nagios_http_port" {
  description = "Host port mapped to Nagios Core Web UI"
  type        = number
  default     = 8080
}
