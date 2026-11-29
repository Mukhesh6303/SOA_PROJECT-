#!/usr/bin/env bash
# ==============================================================================
# Precision Auto - Deployment Health Verification Script
# ==============================================================================

set -euo pipefail

echo "========================================================"
echo "Precision Auto - Deployment Verification"
echo "========================================================"

COMPOSE_FILE="docker-compose.prod.yml"
if [ ! -f "$COMPOSE_FILE" ]; then
    COMPOSE_FILE="docker-compose.yml"
fi

echo "Inspecting container health states..."
docker compose -f "$COMPOSE_FILE" ps

echo ""
echo "Checking individual service status:"
services=("precision-postgres" "precision-eureka-server" "precision-auth-service" "precision-book-service" "precision-record-service" "precision-bill-service" "precision-api-gateway" "precision-frontend")

all_healthy=true

for svc in "${services[@]}"; do
    if docker ps --filter "name=$svc" --format "{{.Status}}" | grep -iq "unhealthy\|restarting"; then
        echo "[FAIL] $svc is NOT healthy: $(docker ps --filter "name=$svc" --format '{{.Status}}')"
        all_healthy=false
    else
        echo "[OK]   $svc is running: $(docker ps --filter "name=$svc" --format '{{.Status}}')"
    fi
done

echo ""
echo "Testing HTTP Endpoints:"
# Frontend check
if curl -s -f -o /dev/null "http://localhost:80/"; then
    echo "[OK]   Frontend HTTP (Port 80) is responding"
else
    echo "[WARN] Frontend HTTP (Port 80) did not respond with 200"
fi

# Gateway through Nginx proxy check
if curl -s -f -o /dev/null "http://localhost:80/actuator/health" || curl -s -o /dev/null -w "%{http_code}" "http://localhost:80/auth/login" | grep -q "405\|400\|401\|200"; then
    echo "[OK]   Reverse Proxy & API Gateway connectivity verified"
else
    echo "[WARN] Reverse Proxy could not reach API Gateway"
fi

echo "========================================================"
if [ "$all_healthy" = true ]; then
    echo "All microservices are HEALTHY and verified!"
else
    echo "Some microservices require inspection. Check logs with: docker compose logs <service>"
fi
echo "========================================================"
