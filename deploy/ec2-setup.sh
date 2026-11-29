#!/usr/bin/env bash
# ==============================================================================
# Precision Auto - EC2 Ubuntu Server Provisioning & Docker Setup
# Target OS: Ubuntu 22.04 LTS / Ubuntu 24.04 LTS
# ==============================================================================

set -euo pipefail

echo "========================================================"
echo "Starting Precision Auto EC2 Instance Setup"
echo "========================================================"

# 1. Update system packages
echo "[1/6] Updating system package index..."
sudo apt-get update -y
sudo apt-get upgrade -y

# 2. Install prerequisites
echo "[2/6] Installing prerequisite packages..."
sudo apt-get install -y \
    ca-certificates \
    curl \
    gnupg \
    lsb-release \
    git \
    ufw \
    jq \
    wget

# 3. Add Docker official GPG key and repository
echo "[3/6] Setting up Docker repository..."
sudo install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
sudo chmod a+r /etc/apt/keyrings/docker.gpg

echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
  $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

sudo apt-get update -y

# 4. Install Docker Engine and Docker Compose plugin
echo "[4/6] Installing Docker Engine, containerd, and Docker Compose..."
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

# 5. Enable and start Docker service, add current user to docker group
echo "[5/6] Enabling Docker daemon and configuring user permissions..."
sudo systemctl enable docker
sudo systemctl start docker
sudo usermod -aG docker "$USER"

# 6. Configure Host Firewall (UFW)
echo "[6/6] Configuring host firewall..."
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow 22/tcp comment 'SSH'
sudo ufw allow 80/tcp comment 'HTTP'
sudo ufw allow 443/tcp comment 'HTTPS'
# Explicitly enable firewall (non-interactive)
sudo ufw --force enable

echo "========================================================"
echo "Setup complete! Docker version:"
docker --version || sudo docker --version
docker compose version || sudo docker compose version
echo ""
echo "NOTE: Log out and log back in, or run 'newgrp docker' to use Docker without sudo."
echo "========================================================"
