#!/usr/bin/env bash
# =============================================================================
# Wings API — Production Deployment Scripts
# =============================================================================
# Usage:
#   ./scripts/deploy.sh <git-sha>
#
# Called by GitHub Actions after SSH-ing into EC2.
# Performs: pull → install → migrate → PM2 restart
# =============================================================================

set -euo pipefail

# ── Arguments ─────────────────────────────────────────────────────────────────
GIT_SHA=${1:-""}
if [[ -z "$GIT_SHA" ]]; then
  echo "❌ Error: git SHA is required"
  echo "Usage: $0 <git-sha>"
  exit 1
fi

# ── Paths ─────────────────────────────────────────────────────────────────────
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APP_PATH="$(dirname "$SCRIPT_DIR")"

# ── PM2 app name (must match ecosystem.config.js) ─────────────────────────────
PM2_APP="wings-api"

# ── Logging helper ────────────────────────────────────────────────────────────
log() { echo "[$(date '+%H:%M:%S')] $*"; }
section() { echo ""; echo "══════════════════════════════════════════════"; echo " $*"; echo "══════════════════════════════════════════════"; }

# =============================================================================
section "Wings API Deployment"
log "Commit   : ${GIT_SHA}"
log "App path : ${APP_PATH}"
# =============================================================================

# ── Step 1: Pull latest code ─────────────────────────────────────────────────
section "Step 1/4 — Pull latest code"
cd "$APP_PATH"
log "Running git pull origin main..."
git pull origin main
log "✓ Code updated"

# ── Step 2: Install dependencies ─────────────────────────────────────────────
section "Step 2/4 — Install dependencies"
npm ci
log "✓ Dependencies installed"

# ── Step 3: Run database migrations ──────────────────────────────────────────
section "Step 3/4 — Database migrations"
NODE_ENV=production npm run db:migrate
log "✓ Migrations complete"

# ── Step 4: Restart PM2 ──────────────────────────────────────────────────────
section "Step 4/4 — Restart PM2 process"
if pm2 list --no-color | grep -q "$PM2_APP"; then
  pm2 restart "$PM2_APP" --update-env
  log "✓ PM2 restarted"
else
  log "ℹ $PM2_APP not running — starting fresh..."
  pm2 start ecosystem.config.js --env production
  log "✓ PM2 started"
fi

pm2 save
log "✓ PM2 process list saved"

# ── Summary ───────────────────────────────────────────────────────────────────
section "✅ Deployment Successful"
log "App      : ${PM2_APP}"
log "Commit   : ${GIT_SHA}"
log "Time     : $(date)"
log ""
log "Swagger docs: http://localhost:3000/api-docs"
