#!/bin/bash
set -e

# Ensure runtime directories exist
mkdir -p /var/run/sshd /var/run/nagios

# Start core services (errors on individual service start won't crash PID 1)
service ssh start
service nginx start
service nagios-nrpe-server start

echo "[target-linux] Services started: ssh, nginx, nagios-nrpe-server"

# Keep container running safely while allowing Ansible to restart any service
trap "service nagios-nrpe-server stop; service nginx stop; service ssh stop; exit 0" SIGTERM SIGINT

while true; do
    sleep 5 &
    wait $!
done
