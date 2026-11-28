# Network & Persistent Storage Module
# Creates the isolated Docker bridge network and persistent Nagios volumes.

resource "docker_network" "serverpulse" {
  name   = var.network_name
  driver = "bridge"
}

resource "docker_volume" "nagios_etc" {
  name = "serverpulse_nagios_etc"
}

resource "docker_volume" "nagios_var" {
  name = "serverpulse_nagios_var"
}

resource "docker_volume" "nagios_log" {
  name = "serverpulse_nagios_log"
}
