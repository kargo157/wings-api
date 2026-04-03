#!/usr/bin/env bash
# =============================================================================
# Wings API — Production Deployment Script
# =============================================================================
# Usage:
#   ./scripts/deploy.sh <git-sha>
#
# Called by GitHub Actions after SSH-ing into EC2.
# Performs: backup → git update → install → migrate → PM2 reload
#
# Environment:
#   This script runs as the SSH user on EC2.
#   The .env file in APP_PATH must already exist with production credentials.
# =============================================================================

set -euo pipefail   # e=exit on error, u=unset var = error, o pipefail

# ── Arguments ─────────────────────────────────────────────────────────────────
GIT_SHA=${1:-""}
if [[ -z "$GIT_SHA" ]]; then
  echo "❌ Error: git SHA is required"
  echo "Usage: $0 <git-sha>"
  exit 1
fi

# ── Paths ─────────────────────────────────────────────────────────────────────
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APP_PATH="$(dirname "$SCRIPT_DIR")"           # one level up from scripts/
BACKUP_BASE="$(dirname "$APP_PATH")/wings-api-backups"
TIMESTAMP="$(date +%Y%m%d_%H%M%S)"
SHORT_SHA="${GIT_SHA:0:8}"
BACKUP_PATH="${BACKUP_BASE}/backup_${TIMESTAMP}_${SHORT_SHA}"

# ── PM2 app name (must match ecosystem.config.js) ─────────────────────────────
PM2_APP="wings-api"

# ── Logging helper ────────────────────────────────────────────────────────────
log() { echo "[$(date '+%H:%M:%S')] $*"; }
section() { echo ""; echo "══════════════════════════════════════════════"; echo " $*"; echo "══════════════════════════════════════════════"; }

# =============================================================================
section "Wings API Deployment"
log "Commit   : ${GIT_SHA}"
log "App path : ${APP_PATH}"
log "Backup   : ${BACKUP_PATH}"
# =============================================================================

# ── Step 1: Create backup ────────────────────────────────────────────────────
section "Step 1/6 — Backup current deployment"
mkdir -p "$BACKUP_BASE"

if [[ -d "$APP_PATH" ]]; then
  cp -r "$APP_PATH" "$BACKUP_PATH"
  log "✓ Backup created: $(du -sh "$BACKUP_PATH" | cut -f1)"
else
  log "⚠ APP_PATH does not exist yet — skipping backup (fresh install)"
fi

# Prune backups older than 7 days (keep disk clean)
find "$BACKUP_BASE" -maxdepth 1 -name "backup_*" -type d -mtime +7 -exec rm -rf {} + 2>/dev/null || true
log "✓ Old backups pruned (>7 days)"

# ── Step 2: Update code ───────────────────────────────────────────────────────
section "Step 2/6 — Update code to ${SHORT_SHA}"
cd "$APP_PATH"

# Fetch all remote changes
git fetch origin main

# Hard-reset to the exact tested SHA — guarantees we deploy what CI tested
git reset --hard "$GIT_SHA"

log "✓ Code updated to $(git log -1 --pretty='%h — %s (%an)')"

# ── Step 3: Install dependencies ─────────────────────────────────────────────
section "Step 3/6 — Install dependencies"
# Full install (including devDependencies) so sequelize-cli is available
# for migrations. PM2 runs in production mode via ecosystem.config.js.
npm ci
log "✓ Dependencies installed ($(npm list --depth=0 2>/dev/null | wc -l) packages)"

# ── Step 4: Run database migrations ──────────────────────────────────────────
section "Step 4/6 — Database migrations"
log "Running pending migrations..."
NODE_ENV=production npm run db:migrate
log "✓ Migrations complete"

# Show migration status for the audit log
log "Migration status:"
NODE_ENV=production npm run db:migrate:status 2>/dev/null || true

# ── Step 5: Reload PM2 (zero-downtime) ───────────────────────────────────────
section "Step 5/6 — Reload PM2 process"

# 'reload' performs zero-downtime restart:
# PM2 starts new instance → waits for it to be ready → kills old instance
# Falls back to 'restart' if app is not currently running
if pm2 list --no-color | grep -q "$PM2_APP"; then
  pm2 reload "$PM2_APP" --update-env
  log "✓ PM2 reloaded (zero-downtime)"
else
  log "ℹ $PM2_APP not running — starting fresh..."
  pm2 start ecosystem.config.js --env production
  log "✓ PM2 started"
fi

# Persist process list so it survives server reboot
pm2 save
log "✓ PM2 process list saved"

# ── Step 6: Verify deployment ─────────────────────────────────────────────────
section "Step 6/6 — Verify deployment"
sleep 3   # give PM2 a moment to stabilise

PM2_STATUS=$(pm2 jlist 2>/dev/null | \
  node -e "
    const apps = JSON.parse(require('fs').readFileSync('/dev/stdin','utf8'));
    const app  = apps.find(a => a.name === '${PM2_APP}');
    process.stdout.write(app ? app.pm2_env.status : 'not_found');
  " 2>/dev/null || echo "unknown")

log "PM2 status: $PM2_STATUS"

if [[ "$PM2_STATUS" != "online" ]]; then
  echo ""
  echo "❌ Deployment FAILED — PM2 status is '$PM2_STATUS'"
  echo ""
  echo "Last 50 log lines:"
  pm2 logs "$PM2_APP" --lines 50 --nostream 2>/dev/null || true
  echo ""
  echo "To rollback:"
  echo "  bash ${APP_PATH}/scripts/rollback.sh ${BACKUP_BASE} ${APP_PATH}"
  exit 1
fi

# ── Summary ───────────────────────────────────────────────────────────────────
section "✅ Deployment Successful"
log "App      : ${PM2_APP}"
log "Version  : ${GIT_SHA}"
log "PM2      : ${PM2_STATUS}"
log "Time     : $(date)"
log ""
log "Swagger docs: http://localhost:3000/api-docs"
