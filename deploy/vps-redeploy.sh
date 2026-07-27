#!/bin/bash
# Safe update redeploy — does NOT wipe Docker volumes/DB.
set -euo pipefail
cd /opt/kadoos-portal
tar -xzf /root/kadoos-portal.tar.gz
docker compose -f docker-compose.prod.yml --env-file .env.production up -d --build

echo "waiting for health..."
for i in $(seq 1 60); do
  if curl -fsS http://127.0.0.1:3000/api/health; then
    echo
    echo HEALTH_OK
    break
  fi
  echo "try $i"
  sleep 5
done

docker compose -f docker-compose.prod.yml --env-file .env.production ps
cp deploy/Caddyfile /etc/caddy/Caddyfile
systemctl reload caddy || systemctl restart caddy

chmod +x deploy/seed-rbac-features.sh
./deploy/seed-rbac-features.sh || echo "SEED_RBAC_WARN"

echo ALL_SETUP_COMPLETE
