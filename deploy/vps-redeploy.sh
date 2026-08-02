#!/bin/bash
# Safe update redeploy — does NOT wipe Docker volumes/DB.
set -euo pipefail
cd /opt/kadoos-portal
tar -xzf /root/kadoos-portal.tar.gz
# Re-exec freshly extracted script so post-steps (blog publish, etc.) stay current.
if [[ "${KADOOS_REDEPLOY_REEXEC:-}" != "1" ]]; then
  export KADOOS_REDEPLOY_REEXEC=1
  exec bash /opt/kadoos-portal/deploy/vps-redeploy.sh
fi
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

if [[ -f deploy/publish-blog-on-vps.sh ]]; then
  chmod +x deploy/publish-blog-on-vps.sh
  ./deploy/publish-blog-on-vps.sh || echo "BLOG_PUBLISH_WARN"
fi

echo ALL_SETUP_COMPLETE
