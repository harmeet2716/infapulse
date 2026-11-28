# Target Linux Server Module
# Builds and runs the monitored Ubuntu node with SSH, Nginx HTTP, and NRPE.

resource "docker_image" "target_linux" {
  name = "serverpulse/target-linux:latest"

  build {
    context    = var.build_context
    dockerfile = "Dockerfile"
  }
}

resource "docker_container" "target_linux" {
  name     = var.container_name
  hostname = var.container_name
  image    = docker_image.target_linux.image_id
  restart  = "unless-stopped"

  networks_advanced {
    name = var.network_name
  }

  ports {
    internal = 22
    external = var.ssh_port
  }

  ports {
    internal = 80
    external = var.http_port
  }

  ports {
    internal = 5666
    external = 5666
  }
}
