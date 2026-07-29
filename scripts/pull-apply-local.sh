#!/usr/bin/env bash
# Pull latest from git (if any) and apply to the local app:
#   deps install → local Postgres up → prisma migrate → restart next dev
#
# Usage (from repo root):
#   ./scripts/pull-apply-local.sh
#   ./scripts/pull-apply-local.sh --seed          # also run prisma db seed
#   ./scripts/pull-apply-local.sh --no-restart    # skip killing/restarting :3000
#   npm run sync:local
#
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

DO_SEED=0
RESTART_DEV=1
REMOTE="${REMOTE:-origin}"
BRANCH="$(git rev-parse --abbrev-ref HEAD)"
COMPOSE_FILE="docker-compose.local-dev.yml"
LOCAL_DATABASE_URL="postgresql://kadoos:kadoos_local_dev@localhost:5433/kadoos_portal?schema=public"

for arg in "$@"; do
  case "$arg" in
    --seed) DO_SEED=1 ;;
    --no-restart) RESTART_DEV=0 ;;
    -h|--help)
      sed -n '2,12p' "$0"
      exit 0
      ;;
    *)
      echo "Unknown flag: $arg (use --seed or --no-restart)" >&2
      exit 1
      ;;
  esac
done

log() { printf '\n==> %s\n' "$*"; }
die() { printf 'ERROR: %s\n' "$*" >&2; exit 1; }

# ─── 1) Git check ────────────────────────────────────────────────────────────
log "Git status (branch: $BRANCH)"
git status -sb

if ! git rev-parse --abbrev-ref --symbolic-full-name "@{u}" >/dev/null 2>&1; then
  die "No upstream for $BRANCH. Set with: git push -u $REMOTE $BRANCH"
fi

if [[ -n "$(git status --porcelain)" ]]; then
  die "Working tree is dirty. Commit/stash local changes first."
fi

log "Fetching $REMOTE..."
git fetch "$REMOTE"

# commits on upstream not in local / commits on local not in upstream
REMOTE_AHEAD="$(git rev-list --count "HEAD..@{u}")"
LOCAL_AHEAD="$(git rev-list --count "@{u}..HEAD")"

printf 'Local vs upstream: behind=%s ahead=%s\n' "$REMOTE_AHEAD" "$LOCAL_AHEAD"

PULLED=0
LOCK_BEFORE="$(git rev-parse HEAD:package-lock.json 2>/dev/null || true)"

if [[ "$LOCAL_AHEAD" -gt 0 ]]; then
  die "Local branch is ahead of upstream by $LOCAL_AHEAD commit(s). Push or reset before syncing."
fi

if [[ "$REMOTE_AHEAD" -gt 0 ]]; then
  log "Pulling $REMOTE_AHEAD new commit(s) (ff-only)..."
  git pull --ff-only "$REMOTE" "$BRANCH"
  PULLED=1
  git log -1 --oneline
else
  log "Already up to date with upstream."
fi

LOCK_AFTER="$(git rev-parse HEAD:package-lock.json 2>/dev/null || true)"

# ─── 2) Dependencies ─────────────────────────────────────────────────────────
if [[ "$PULLED" -eq 1 && "$LOCK_BEFORE" != "$LOCK_AFTER" ]] || [[ ! -d node_modules ]]; then
  log "Installing npm dependencies..."
  npm install
else
  log "Skipping npm install (lockfile unchanged / node_modules present)."
fi

# ─── 3) Local Postgres ───────────────────────────────────────────────────────
if ! command -v docker >/dev/null 2>&1; then
  die "docker not found. Install Docker Desktop / Engine."
fi

log "Ensuring local Postgres ($COMPOSE_FILE)..."
docker compose -f "$COMPOSE_FILE" up -d

log "Waiting for Postgres health..."
for i in $(seq 1 30); do
  if docker exec kadoos-portal-db pg_isready -U kadoos -d kadoos_portal >/dev/null 2>&1; then
    echo "Postgres ready."
    break
  fi
  if [[ "$i" -eq 30 ]]; then
    die "Postgres did not become ready in time."
  fi
  sleep 1
done

# Prefer repo .env, but force local-dev URL so migrate/dev hit the compose DB.
export DATABASE_URL="${DATABASE_URL:-$LOCAL_DATABASE_URL}"
# If .env still points at :5432 (common mismatch), override to compose port.
if [[ "${DATABASE_URL}" == *":5432/"* ]]; then
  log "DATABASE_URL uses :5432 — overriding to local-dev :5433 for this run."
  export DATABASE_URL="$LOCAL_DATABASE_URL"
fi

# ─── 4) Prisma ───────────────────────────────────────────────────────────────
log "prisma generate + migrate deploy..."
npx prisma generate
npx prisma migrate deploy

if [[ "$DO_SEED" -eq 1 ]]; then
  log "prisma db seed..."
  npm run db:seed
fi

# ─── 5) Restart Next.js ──────────────────────────────────────────────────────
if [[ "$RESTART_DEV" -eq 1 ]]; then
  log "Restarting Next.js on :3000..."
  if command -v lsof >/dev/null 2>&1; then
    PIDS="$(lsof -ti tcp:3000 2>/dev/null || true)"
    if [[ -n "${PIDS}" ]]; then
      # shellcheck disable=SC2086
      kill $PIDS 2>/dev/null || true
      sleep 1
    fi
  fi
  nohup npm run dev >"${ROOT}/.next-dev.log" 2>&1 &
  echo "Dev server starting (log: .next-dev.log). Waiting for Ready..."
  for i in $(seq 1 60); do
    if curl -fsS -o /dev/null http://127.0.0.1:3000/ 2>/dev/null; then
      echo "App OK → http://localhost:3000"
      break
    fi
    if [[ "$i" -eq 60 ]]; then
      echo "WARN: server did not answer yet; check .next-dev.log" >&2
    fi
    sleep 1
  done
fi

log "Done."
if [[ "$PULLED" -eq 1 ]]; then
  echo "Applied latest git changes."
else
  echo "No new git commits; deps/DB/app still refreshed as needed."
fi
