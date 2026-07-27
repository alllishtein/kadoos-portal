#!/bin/sh
set -e

UPLOADS_DIR="${STORAGE_LOCAL_ROOT:-/app/storage/uploads}"
mkdir -p "$UPLOADS_DIR"

if [ "$(id -u)" = "0" ]; then
  chown -R nextjs:nodejs "$UPLOADS_DIR" 2>/dev/null || true
fi

echo "[entrypoint] prisma migrate deploy..."
if [ "$(id -u)" = "0" ]; then
  su-exec nextjs prisma migrate deploy
else
  prisma migrate deploy
fi

echo "[entrypoint] starting Next.js..."
if [ "$(id -u)" = "0" ]; then
  exec su-exec nextjs node server.js
else
  exec node server.js
fi
