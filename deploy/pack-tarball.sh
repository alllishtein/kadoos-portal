#!/usr/bin/env bash
# Build kadoos-portal.tar.gz for VPS tarball deploy (Mac/Linux).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="${1:-$ROOT/kadoos-portal.tar.gz}"

cd "$ROOT"
tar -czf "$OUT" \
  --exclude=node_modules \
  --exclude=.next \
  --exclude=.git \
  --exclude=.env \
  --exclude=.env.local \
  --exclude=.env.production \
  --exclude='*.tar.gz' \
  .

echo "PACKED $OUT ($(du -h "$OUT" | awk '{print $1}'))"
