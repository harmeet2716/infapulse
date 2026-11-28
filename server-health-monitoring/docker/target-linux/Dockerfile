# Target Linux Server Image for ServerPulse
# Runs Ubuntu 22.04 with SSH, Nginx (HTTP), and Nagios NRPE agent
FROM ubuntu:22.04

ENV DEBIAN_FRONTEND=noninteractive

# Install SSH server, Nginx web server, NRPE agent, and Nagios plugins
RUN apt-get update && apt-get install -y --no-install-recommends \
    openssh-server \
    nginx \
    nagios-nrpe-server \
    monitoring-plugins \
    monitoring-plugins-basic \
    monitoring-plugins-standard \
    iputils-ping \
    procps \
    bc \
    curl \
    sudo \
    python3 \
    && rm -rf /var/lib/apt/lists/*

# Create Ansible management user with passwordless sudo
RUN useradd -m -s /bin/bash ansible && \
    echo "ansible:ansible123" | chpasswd && \
    echo "ansible ALL=(ALL) NOPASSWD:ALL" > /etc/sudoers.d/ansible && \
    chmod 0440 /etc/sudoers.d/ansible

# Configure SSH for Ansible and Nagios check_ssh
RUN mkdir -p /var/run/sshd && \
    sed -i 's/#PasswordAuthentication yes/PasswordAuthentication yes/' /etc/ssh/sshd_config && \
    sed -i 's/#PermitRootLogin prohibit-password/PermitRootLogin no/' /etc/ssh/sshd_config

# Allow NRPE connections from Docker networks and localhost by default
RUN sed -i 's/^allowed_hosts=.*/allowed_hosts=127.0.0.1,::1,172.16.0.0\/12,10.0.0.0\/8,192.168.0.0\/16/' /etc/nagios/nrpe.cfg && \
    sed -i 's/^dont_blame_nrpe=.*/dont_blame_nrpe=1/' /etc/nagios/nrpe.cfg

# Copy custom Nagios check plugins (CPU and Memory utilization)
COPY plugins/check_cpu.sh /usr/local/lib/nagios/plugins/check_cpu.sh
COPY plugins/check_mem.sh /usr/local/lib/nagios/plugins/check_mem.sh
RUN sed -i 's/\r$//' /usr/local/lib/nagios/plugins/*.sh && \
    chmod +x /usr/local/lib/nagios/plugins/*.sh

# Copy custom landing page for Nginx so HTTP check has meaningful content
COPY index.html /var/www/html/index.html

# Entrypoint keeps container alive independently of individual services
# so stopping nginx/ssh/nrpe during demos does not terminate the container
COPY entrypoint.sh /entrypoint.sh
RUN sed -i 's/\r$//' /entrypoint.sh && chmod +x /entrypoint.sh

EXPOSE 22 80 5666

HEALTHCHECK --interval=15s --timeout=5s --start-period=10s --retries=3 \
    CMD /usr/lib/nagios/plugins/check_nrpe -H 127.0.0.1 || exit 1

ENTRYPOINT ["/entrypoint.sh"]
