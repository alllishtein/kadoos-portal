#!/bin/bash
# Pull latest main and rebuild production stack (safe — keeps DB volume).
set -euo pipefail
cd /opt/kadoos-portal

git fetch origin main
git pull --ff-only origin main

docker compose -f docker-compose.prod.yml --env-file .env.production up -d --build

echo "waiting for health..."
for i in $(seq 1 60); do
  if curl -fsS http://127.0.0.1:3000/api/health >/dev/null; then
    echo HEALTH_OK
    break
  fi
  echo "try $i"
  sleep 5
done

docker compose -f docker-compose.prod.yml --env-file .env.production ps

if [[ -x deploy/seed-rbac-features.sh ]]; then
  ./deploy/seed-rbac-features.sh || echo "SEED_RBAC_WARN"
fi

echo DEPLOY_COMPLETE
