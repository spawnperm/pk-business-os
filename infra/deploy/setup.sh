#!/bin/bash
# PK Business OS — Server Setup Script
# Run on fresh Ubuntu 22.04+ VPS as root

set -e

echo "=== PK Business OS Server Setup ==="

# 1. Install Docker
apt-get update
apt-get install -y ca-certificates curl
install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
chmod a+r /etc/apt/keyrings/docker.asc
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | tee /etc/apt/sources.list.d/docker.list > /dev/null
apt-get update
apt-get install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin

# 2. Create app user
useradd -m -s /bin/bash pk || true
usermod -aG docker pk

# 3. Create app directory
mkdir -p /opt/pk
chown pk:pk /opt/pk

# 4. Setup SSH deploy key
mkdir -p /home/pk/.ssh
chmod 700 /home/pk/.ssh

# 5. Install fail2ban
apt-get install -y fail2ban
systemctl enable fail2ban
systemctl start fail2ban

# 6. Configure UFW
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp
ufw --force enable

echo "=== Setup Complete ==="
echo "Next steps:"
echo "  1. Copy your SSH key: ssh-copy-id pk@<server-ip>"
echo "  2. Clone repo: git clone https://github.com/YOUR_ORG/pk /opt/pk"
echo "  3. Copy .env: cp /opt/pk/.env.example /opt/pk/.env"
echo "  4. Start: cd /opt/pk && docker compose -f infra/deploy/docker-compose.prod.yml up -d"
echo "  5. Get SSL cert: docker compose -f infra/deploy/docker-compose.prod.yml run --rm certbot certonly --webroot -w /var/www/certbot -d yourdomain.com"
