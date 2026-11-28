# Nagios Core Monitoring Server Module
# Builds and runs the Nagios Core container with persistent config/state/log volumes.

resource "docker_image" "nagios_server" {
  name = "serverpulse/nagios:latest"

  build {
    context    = var.build_context
    dockerfile = "Dockerfile"
  }
}

resource "docker_container" "nagios_server" {
  name     = var.container_name
  hostname = var.container_name
  image    = docker_image.nagios_server.image_id
  restart  = "unless-stopped"

  networks_advanced {
    name = var.network_name
  }

  ports {
    internal = 80
    external = var.http_port
  }

  ports {
    internal = 22
    external = var.ssh_port
  }

  volumes {
    volume_name    = var.nagios_etc_vol
    container_path = "/etc/nagios4/conf.d"
  }

  volumes {
    volume_name    = var.nagios_var_vol
    container_path = "/var/lib/nagios4"
  }

  volumes {
    volume_name    = var.nagios_log_vol
    container_path = "/var/log/nagios4"
  }
}
