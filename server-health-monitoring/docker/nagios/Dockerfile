# Nagios Core Monitoring Server Image for ServerPulse
# Runs Ubuntu 22.04 with Nagios 4, NRPE client plugin, Apache2 Web UI, and SSH for Ansible
FROM ubuntu:22.04

ENV DEBIAN_FRONTEND=noninteractive

RUN apt-get update && apt-get install -y --no-install-recommends \
    nagios4 \
    nagios4-cgi \
    nagios-nrpe-plugin \
    monitoring-plugins \
    monitoring-plugins-basic \
    monitoring-plugins-standard \
    apache2 \
    apache2-utils \
    openssh-server \
    iputils-ping \
    curl \
    sudo \
    python3 \
    && rm -rf /var/lib/apt/lists/*

# Enable Apache modules required by Nagios4 Web UI
RUN a2enmod cgi rewrite authz_groupfile auth_digest

# Create Ansible management user with passwordless sudo
RUN useradd -m -s /bin/bash ansible && \
    echo "ansible:ansible123" | chpasswd && \
    echo "ansible ALL=(ALL) NOPASSWD:ALL" > /etc/sudoers.d/ansible && \
    chmod 0440 /etc/sudoers.d/ansible

# Configure SSH for Ansible
RUN mkdir -p /var/run/sshd && \
    sed -i 's/#PasswordAuthentication yes/PasswordAuthentication yes/' /etc/ssh/sshd_config && \
    sed -i 's/#PermitRootLogin prohibit-password/PermitRootLogin no/' /etc/ssh/sshd_config

# Allow Nagios4 Web UI access without blocking local demo, and ensure conf.d is enabled
RUN mkdir -p /etc/nagios4/conf.d /var/lib/nagios4/rw /var/log/nagios4 && \
    chown -R nagios:nagios /var/lib/nagios4 /var/log/nagios4 && \
    sed -i 's/^use_authentication=1/use_authentication=0/' /etc/nagios4/cgi.cfg && \
    if [ -f /etc/apache2/conf-available/nagios4-cgi.conf ]; then \
        sed -i 's/Require valid-user/Require all granted/' /etc/apache2/conf-available/nagios4-cgi.conf; \
        sed -i 's/Require ip .*/Require all granted/' /etc/apache2/conf-available/nagios4-cgi.conf; \
    fi

# Ensure nagios.cfg reads custom config files from /etc/nagios4/conf.d and sets fast check intervals
RUN grep -q '^cfg_dir=/etc/nagios4/conf.d' /etc/nagios4/nagios.cfg || \
    echo 'cfg_dir=/etc/nagios4/conf.d' >> /etc/nagios4/nagios.cfg && \
    sed -i 's/^interval_length=.*/interval_length=10/' /etc/nagios4/nagios.cfg && \
    sed -i 's/^status_update_interval=.*/status_update_interval=5/' /etc/nagios4/nagios.cfg

COPY entrypoint.sh /entrypoint.sh
RUN sed -i 's/\r$//' /entrypoint.sh && chmod +x /entrypoint.sh

EXPOSE 80 22

HEALTHCHECK --interval=15s --timeout=5s --start-period=15s --retries=3 \
    CMD /usr/sbin/nagios4 -v /etc/nagios4/nagios.cfg > /dev/null 2>&1 && pgrep -x nagios4 > /dev/null || exit 1

ENTRYPOINT ["/entrypoint.sh"]
