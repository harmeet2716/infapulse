variable "container_name" {
  type = string
}

variable "network_name" {
  type = string
}

variable "build_context" {
  type = string
}

variable "ssh_port" {
  type = number
}

variable "http_port" {
  type = number
}

variable "nagios_etc_vol" {
  type = string
}

variable "nagios_var_vol" {
  type = string
}

variable "nagios_log_vol" {
  type = string
}
