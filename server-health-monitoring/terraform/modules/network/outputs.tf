output "network_name" {
  value = docker_network.serverpulse.name
}

output "nagios_etc_volume_name" {
  value = docker_volume.nagios_etc.name
}

output "nagios_var_volume_name" {
  value = docker_volume.nagios_var.name
}

output "nagios_log_volume_name" {
  value = docker_volume.nagios_log.name
}
