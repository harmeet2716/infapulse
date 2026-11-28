# Root Terraform Module for ServerPulse
# Provisions the Docker network, persistent storage volumes, target Linux node, and Nagios Core server.

module "network" {
  source = "./modules/network"

  network_name = var.network_name
}

module "target_server" {
  source = "./modules/target_server"

  container_name = var.target_container_name
  network_name   = module.network.network_name
  build_context  = abspath("${path.module}/../docker/target-linux")
  ssh_port       = var.target_ssh_port
  http_port      = var.target_http_port
}

module "nagios_server" {
  source = "./modules/nagios_server"

  container_name   = var.nagios_container_name
  network_name     = module.network.network_name
  build_context    = abspath("${path.module}/../docker/nagios")
  ssh_port         = var.nagios_ssh_port
  http_port        = var.nagios_http_port
  nagios_etc_vol   = module.network.nagios_etc_volume_name
  nagios_var_vol   = module.network.nagios_var_volume_name
  nagios_log_vol   = module.network.nagios_log_volume_name

  depends_on = [module.target_server]
}
