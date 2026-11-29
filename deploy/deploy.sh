#!/usr/bin/env bash
# ==============================================================================
# Precision Auto - Production Deployment Script
# ==============================================================================

set -euo pipefail

APP_DIR="${APP_DIR:-$HOME/precision-auto}"
ENV_FILE="$APP_DIR/.env"

echo "========================================================"
echo "Deploying Precision Auto Microservices"
echo "========================================================"

cd "$APP_DIR"

if [ ! -f "$ENV_FILE" ]; then
    echo "ERROR: Production .env file not found at $ENV_FILE"
    echo "Please copy .env.example to .env and configure production credentials."
    exit 1
fi

echo "[1/4] Pulling / building production Docker images..."
docker compose -f docker-compose.prod.yml build

echo "[2/4] Starting services in detached mode..."
docker compose -f docker-compose.prod.yml up -d

echo "[3/4] Checking running containers..."
docker compose -f docker-compose.prod.yml ps

echo "[4/4] Verifying health..."
sleep 15
./deploy/verify-deployment.sh

echo "========================================================"
echo "Precision Auto deployment completed successfully!"
echo "========================================================"
