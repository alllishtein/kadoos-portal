#!/usr/bin/env bash
# Pack, upload, and redeploy on VPS (Mac/Linux). Requires SSH key access.
#
# Usage:
#   export VPS_HOST=185.231.112.240 VPS_USER=root
#   ./deploy/deploy-to-vps.sh
#
# Optional: VPS_PORT (default 22), TARBALL path override as first arg.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
VPS_HOST="${VPS_HOST:?Set VPS_HOST (e.g. export VPS_HOST=185.231.112.240)}"
VPS_USER="${VPS_USER:-root}"
VPS_PORT="${VPS_PORT:-22}"
TARBALL="${1:-$ROOT/kadoos-portal.tar.gz}"
REMOTE_TAR="/root/kadoos-portal.tar.gz"
REMOTE_SCRIPT="/opt/kadoos-portal/deploy/vps-redeploy.sh"

"$ROOT/deploy/pack-tarball.sh" "$TARBALL"

echo "==> upload $TARBALL -> ${VPS_USER}@${VPS_HOST}:${REMOTE_TAR}"
scp -P "$VPS_PORT" "$TARBALL" "${VPS_USER}@${VPS_HOST}:${REMOTE_TAR}"

echo "==> redeploy on VPS"
ssh -p "$VPS_PORT" "${VPS_USER}@${VPS_HOST}" "bash ${REMOTE_SCRIPT}"

echo "DEPLOY_COMPLETE"
