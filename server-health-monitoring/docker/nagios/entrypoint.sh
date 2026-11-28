#!/bin/bash
set -e

mkdir -p /var/run/sshd /var/lib/nagios4/rw /var/log/nagios4 /etc/nagios4/conf.d
chown -R nagios:nagios /var/lib/nagios4 /var/log/nagios4

# Ensure status.dat and nagios.log are readable by mounted Flask backend container
chmod 755 /var/lib/nagios4 /var/log/nagios4

# Validate Nagios config before starting
/usr/sbin/nagios4 -v /etc/nagios4/nagios.cfg

# Start SSH, Apache2 (Nagios Web UI), and Nagios Core daemon
service ssh start
service apache2 start
service nagios4 start

echo "[nagios-server] Services started: ssh, apache2, nagios4"

trap "service nagios4 stop; service apache2 stop; service ssh stop; exit 0" SIGTERM SIGINT

while true; do
    sleep 5 &
    wait $!
done
