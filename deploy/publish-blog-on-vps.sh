#!/bin/bash
# Publish content/blog/*.md into Website CMS on production (idempotent).
# Lean install (no full npm ci) — VPS npm registry is often flaky.
set -euo pipefail
cd /opt/kadoos-portal

PASS=$(grep '^POSTGRES_PASSWORD=' .env.production | cut -d= -f2-)
USER=$(grep '^POSTGRES_USER=' .env.production | cut -d= -f2-)
DB=$(grep '^POSTGRES_DB=' .env.production | cut -d= -f2-)
USER=${USER:-kadoos}
DB=${DB:-kadoos_portal}
NET=$(docker inspect kadoos-portal-app --format '{{range $k, $_ := .NetworkSettings.Networks}}{{$k}}{{end}}')
VOL=$(docker volume ls -q | grep -E 'kadoos_uploads$' | head -n1)

if [ -z "$PASS" ] || [ -z "$NET" ]; then
  echo "Missing POSTGRES_PASSWORD or app network"
  exit 1
fi

if [ ! -d content/blog ]; then
  echo "Missing content/blog on host — extract latest tarball first"
  exit 1
fi

echo "==> publish editorial blog Markdown into CMS (lean)"
DOCKER_ARGS=(
  --rm
  --name kadoos-blog-publish
  --network "$NET"
  -v /opt/kadoos-portal:/src:ro
  -e DATABASE_URL="postgresql://${USER}:${PASS}@db:5432/${DB}?schema=public"
  -e STORAGE_PROVIDER=local
  -e npm_config_fetch_retries=8
  -e npm_config_fetch_timeout=600000
)
if [ -n "$VOL" ]; then
  DOCKER_ARGS+=(-v "${VOL}:/work/storage/uploads")
fi

docker run "${DOCKER_ARGS[@]}" node:22-bookworm bash -lc '
set -e
mkdir -p /work && cd /work
npm init -y >/dev/null
npm install --no-audit --no-fund --fetch-retries=8 --fetch-timeout=600000 \
  prisma@6.19.3 @prisma/client@6.19.3 tsx@4 \
  @aws-sdk/client-s3 @aws-sdk/s3-request-presigner
mkdir -p prisma scripts lib/website lib/providers/storage content/blog public/home
cp /src/prisma/schema.prisma prisma/
cp -a /src/prisma/migrations prisma/ 2>/dev/null || true
cp /src/scripts/publish-blog-editorial.ts scripts/
cp /src/lib/website/blog-markdown.ts lib/website/
cp -a /src/lib/providers/storage/. lib/providers/storage/
cp /src/content/blog/*.md content/blog/
mkdir -p public/home public/blog
cp -a /src/public/home/. public/home/ 2>/dev/null || true
cp -a /src/public/blog/. public/blog/ 2>/dev/null || true
npx prisma generate
npx tsx scripts/publish-blog-editorial.ts
'

echo "BLOG_PUBLISH_DONE"
