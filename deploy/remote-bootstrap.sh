#!/bin/bash
set -euo pipefail

export DEBIAN_FRONTEND=noninteractive

echo "==> apt update"
apt-get update -y
apt-get upgrade -y

echo "==> packages"
apt-get install -y ca-certificates curl git ufw

if ! command -v docker >/dev/null 2>&1; then
  echo "==> install docker"
  curl -fsSL https://get.docker.com | sh
fi

systemctl enable --now docker

echo "==> firewall"
ufw allow OpenSSH || true
ufw allow 80/tcp || true
ufw allow 443/tcp || true
ufw --force enable || true

echo "==> caddy"
if ! command -v caddy >/dev/null 2>&1; then
  apt-get install -y debian-keyring debian-archive-keyring apt-transport-https
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' | tee /etc/apt/sources.list.d/caddy-stable.list
  apt-get update -y
  apt-get install -y caddy
fi

echo "==> app directory"
mkdir -p /opt/kadoos-portal
cd /opt/kadoos-portal

if [ ! -d .git ]; then
  git clone https://github.com/alllishtein/kadoos-portal.git .
else
  git fetch origin
  git reset --hard origin/main
fi

if [ -f /root/kadoos-env.production ]; then
  cp /root/kadoos-env.production /opt/kadoos-portal/.env.production
  chmod 600 /opt/kadoos-portal/.env.production
fi

echo "==> docker compose build/up"
docker compose -f docker-compose.prod.yml --env-file .env.production up -d --build

echo "==> wait health"
for i in $(seq 1 60); do
  if curl -fsS http://127.0.0.1:3000/api/health >/tmp/health.json 2>/dev/null; then
    cat /tmp/health.json
    echo
    break
  fi
  echo "waiting health... $i"
  sleep 5
done

echo "==> caddy config"
cp /opt/kadoos-portal/deploy/Caddyfile /etc/caddy/Caddyfile
systemctl enable --now caddy
systemctl reload caddy || systemctl restart caddy

echo "==> seed once"
chmod +x /opt/kadoos-portal/deploy/seed-once.sh || true
# seed may need network for npm install tsx - run and tolerate if already seeded
/opt/kadoos-portal/deploy/seed-once.sh || echo "SEED_WARN: seed failed or already exists"

# cron for notifications + ticket SLA sweep (ADR-044) + website scheduled publish
CRON_SECRET=$(grep '^CRON_SECRET=' /opt/kadoos-portal/.env.production | cut -d= -f2-)
(crontab -l 2>/dev/null | grep -v 'notifications/dispatch' | grep -v 'tickets/sla-sweep' | grep -v 'website/schedule' || true; \
  echo "*/2 * * * * curl -fsS -X POST -H \"Authorization: Bearer ${CRON_SECRET}\" https://kadooseng.com/api/cron/notifications/dispatch >/dev/null 2>&1"; \
  echo "*/2 * * * * curl -fsS -X POST -H \"Authorization: Bearer ${CRON_SECRET}\" -H \"Content-Type: application/json\" -d '{\"batchSize\":100}' https://kadooseng.com/api/cron/tickets/sla-sweep >/dev/null 2>&1"; \
  echo "*/5 * * * * curl -fsS -X POST -H \"Authorization: Bearer ${CRON_SECRET}\" https://kadooseng.com/api/cron/website/schedule >/dev/null 2>&1") | crontab -

echo "==> DONE"
docker compose -f /opt/kadoos-portal/docker-compose.prod.yml ps
curl -fsS http://127.0.0.1:3000/api/health || true
echo
