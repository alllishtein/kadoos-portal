#!/bin/bash
set -euo pipefail
cd /opt/kadoos-portal
tar -xzf /root/kadoos-portal.tar.gz
docker compose -f docker-compose.prod.yml --env-file .env.production down -v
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

docker compose -f docker-compose.prod.yml ps
cp deploy/Caddyfile /etc/caddy/Caddyfile
systemctl reload caddy || systemctl restart caddy
chmod +x deploy/seed-once.sh
./deploy/seed-once.sh || true

CRON_SECRET=$(grep '^CRON_SECRET=' .env.production | cut -d= -f2-)
(crontab -l 2>/dev/null | grep -v notifications/dispatch || true; \
  echo "*/2 * * * * curl -fsS -X POST -H \"Authorization: Bearer ${CRON_SECRET}\" https://kadooseng.com/api/cron/notifications/dispatch >/dev/null 2>&1") | crontab -

echo ALL_SETUP_COMPLETE
