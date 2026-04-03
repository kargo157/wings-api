#!/usr/bin/env bash
# =============================================================================
# Wings API — Emergency Rollback Script
# =============================================================================
# Usage:
#   ./scripts/rollback.sh <backup_base_dir> <app_path>
#
# Example:
#   ./scripts/rollback.sh /home/ubuntu/wings-api-backups /var/www/wings-api
#
# What it does:
#   1. Finds the most recent timestamped backup
#   2. Stops the PM2 process
#   3. Reverts the last database migration
#   4. Restores code from the backup
#   5. Restarts PM2
#   6. Verifies the service is online
#
# Run twice to roll back two migrations, etc.
# =============================================================================

set -euo pipefail

# ── Arguments ─────────────────────────────────────────────────────────────────
BACKUP_BASE=${1:-""}
APP_PATH=${2:-""}

if [[ -z "$BACKUP_BASE" || -z "$APP_PATH" ]]; then
  echo "❌ Error: both arguments are required"
  echo "Usage: $0 <backup_base_dir> <app_path>"
  echo ""
  echo "Example:"
  echo "  $0 /home/ubuntu/wings-api-backups /var/www/wings-api"
  exit 1
fi

if [[ ! -d "$BACKUP_BASE" ]]; then
  echo "❌ Backup directory not found: ${BACKUP_BASE}"
  exit 1
fi

# ── PM2 app name ──────────────────────────────────────────────────────────────
PM2_APP="wings-api"

# ── Helpers ───────────────────────────────────────────────────────────────────
log()     { echo "[$(date '+%H:%M:%S')] $*"; }
section() { echo ""; echo "══════════════════════════════════════════════"; echo " $*"; echo "══════════════════════════════════════════════"; }

# ── Find latest backup ────────────────────────────────────────────────────────
LATEST_BACKUP=$(ls -dt "${BACKUP_BASE}"/backup_* 2>/dev/null | head -1 || true)

if [[ -z "$LATEST_BACKUP" ]]; then
  echo "❌ No backups found in: ${BACKUP_BASE}"
  echo "Available contents:"
  ls -la "$BACKUP_BASE" || true
  exit 1
fi

# =============================================================================
section "Wings API Rollback"
log "Restoring from : ${LATEST_BACKUP}"
log "App path       : ${APP_PATH}"
# =============================================================================

# ── Step 1: Confirm ───────────────────────────────────────────────────────────
BACKUP_NAME=$(basename "$LATEST_BACKUP")
log "⚠  This will restore: ${BACKUP_NAME}"
log "⚠  Current code will be REPLACED"
log ""

# Allow non-interactive mode (GitHub Actions / automated calls) to skip prompt
if [[ -t 0 ]]; then   # only prompt when stdin is a terminal
  read -r -p "Continue? [y/N] " CONFIRM
  if [[ ! "$CONFIRM" =~ ^[Yy]$ ]]; then
    log "Rollback cancelled."
    exit 0
  fi
else
  log "Non-interactive mode — proceeding automatically"
fi

# ── Step 2: Stop PM2 service ──────────────────────────────────────────────────
section "Step 1/5 — Stop PM2 service"
if pm2 list --no-color | grep -q "$PM2_APP"; then
  pm2 stop "$PM2_APP"
  log "✓ ${PM2_APP} stopped"
else
  log "ℹ ${PM2_APP} was not running — continuing"
fi

# ── Step 3: Revert last database migration ────────────────────────────────────
section "Step 2/5 — Revert last database migration"
log "Running: NODE_ENV=production npm run db:migrate:undo"

cd "$APP_PATH"
if NODE_ENV=production npm run db:migrate:undo; then
  log "✓ Last migration reverted"
else
  log "⚠ Migration undo failed or no migrations to undo — continuing with code restore"
fi

# ── Step 4: Restore code from backup ─────────────────────────────────────────
section "Step 3/5 — Restore code from backup"
log "Syncing: ${LATEST_BACKUP} → ${APP_PATH}"

# rsync: exact mirror of backup → app path (preserves .env, logs dir)
rsync -av --delete \
  --exclude='.env' \
  --exclude='logs/' \
  "${LATEST_BACKUP}/" \
  "${APP_PATH}/"

log "✓ Code restored from: ${BACKUP_NAME}"

# ── Step 5: Reinstall dependencies (backup may have different node_modules) ──
section "Step 4/5 — Reinstall dependencies"
cd "$APP_PATH"
npm ci
log "✓ Dependencies reinstalled"

# ── Step 6: Restart PM2 ───────────────────────────────────────────────────────
section "Step 5/5 — Restart PM2"
pm2 restart "$PM2_APP" --update-env 2>/dev/null || \
  pm2 start ecosystem.config.js --env production

pm2 save
log "✓ PM2 restarted and saved"

# ── Verify ────────────────────────────────────────────────────────────────────
log "Waiting for service to stabilise (5s)..."
sleep 5

PM2_STATUS=$(pm2 jlist 2>/dev/null | \
  node -e "
    const apps = JSON.parse(require('fs').readFileSync('/dev/stdin','utf8'));
    const app  = apps.find(a => a.name === '${PM2_APP}');
    process.stdout.write(app ? app.pm2_env.status : 'not_found');
  " 2>/dev/null || echo "unknown")

log "PM2 status: $PM2_STATUS"

if [[ "$PM2_STATUS" != "online" ]]; then
  echo ""
  echo "❌ Rollback completed but service is NOT online (status: ${PM2_STATUS})"
  echo ""
  echo "Check logs:"
  pm2 logs "$PM2_APP" --lines 50 --nostream 2>/dev/null || true
  exit 1
fi

# ── Summary ───────────────────────────────────────────────────────────────────
section "✅ Rollback Successful"
log "Restored from : ${BACKUP_NAME}"
log "PM2 status    : ${PM2_STATUS}"
log "Time          : $(date)"
log ""
log "Available backups:"
ls -1t "${BACKUP_BASE}"/backup_* 2>/dev/null | head -5 | sed 's/^/  /'
log ""
log "Run again to roll back another migration."
