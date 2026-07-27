#!/bin/sh
# One-time bootstrap users (super-admin, etc.) — run AFTER first successful deploy.
# Edit SEED_* in .env.production first.
set -e
cd "$(dirname "$0")/.."
docker compose -f docker-compose.prod.yml --env-file .env.production exec -u root app sh -c \
  'npm install -g tsx@4 && su-exec nextjs tsx prisma/seed.ts'
echo "Seed done."
