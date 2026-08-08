#!/bin/bash
# Idempotent: system AppRoles (incl. MANAGING_DIRECTOR) + SiteFeatureFlag defaults.
set -euo pipefail
cd /opt/kadoos-portal

PASS=$(grep '^POSTGRES_PASSWORD=' .env.production | cut -d= -f2-)
USER=$(grep '^POSTGRES_USER=' .env.production | cut -d= -f2-)
DB=$(grep '^POSTGRES_DB=' .env.production | cut -d= -f2-)
USER=${USER:-kadoos}
DB=${DB:-kadoos_portal}
NET=$(docker inspect kadoos-portal-app --format '{{range $k, $_ := .NetworkSettings.Networks}}{{$k}}{{end}}')

if [ -z "$PASS" ] || [ -z "$NET" ]; then
  echo "Missing POSTGRES_PASSWORD or app network"
  exit 1
fi

echo "==> seed AppRoles + site features via one-off node"
docker run --rm --network "$NET" \
  -v /opt/kadoos-portal:/src:ro \
  -e DATABASE_URL="postgresql://${USER}:${PASS}@db:5432/${DB}?schema=public" \
  node:22-bookworm \
  bash -lc '
    set -e
    mkdir -p /work
    tar -C /src --exclude=node_modules --exclude=.next -cf - . | tar -C /work -xf -
    cd /work
    npm ci
    npx prisma generate
    npx tsx --tsconfig tsconfig.json scripts/seed-system-approles.ts
    npx tsx --tsconfig tsconfig.json -e "import { ensureSiteFeatureDefaults } from \"./lib/services/site-features\"; await ensureSiteFeatureDefaults(); console.log(\"SITE_FEATURES_OK\");"
    npx tsx --tsconfig tsconfig.json scripts/sync-notification-templates.ts
  '

echo "SEED_RBAC_FEATURES_DONE"
