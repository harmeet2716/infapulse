output "container_name" {
  value = docker_container.nagios_server.name
}

output "container_id" {
  value = docker_container.nagios_server.id
}
