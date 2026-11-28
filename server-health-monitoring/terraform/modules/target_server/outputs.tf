output "container_name" {
  value = docker_container.target_linux.name
}

output "container_id" {
  value = docker_container.target_linux.id
}
