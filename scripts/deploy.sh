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

# ── Step 1: Update code ───────────────────────────────────────────────────────
section "Step 1/4 — Update code"
cd "$APP_PATH"

# Take ownership of the directory to prevent "dubious ownership" and allow 'git pull' 
# using the ec2-user/ubuntu SSH keys without getting Permission denied!
# Take ownership of the directory to prevent "dubious ownership" and allow 'git pull' using the current user's SSH keys.
log "Ensuring $APP_PATH is owned by $USER (non‑interactive)..."
# -n makes sudo fail silently instead of prompting for a password.
# If the user already owns the files the command succeeds; otherwise we ignore the error.
sudo -n chown -R $USER:$USER "$APP_PATH" 2>/dev/null || true

# Ensure .ssh directory exists
log "Ensuring ~/.ssh directory exists..."
mkdir -p ~/.ssh
chmod 700 ~/.ssh

# Ensure GitHub host key is trusted (non‑interactive)
log "Adding GitHub to known_hosts (if missing)…"
ssh-keyscan -H github.com >> ~/.ssh/known_hosts 2>/dev/null || true

# Take pull from main directly
log "Running git pull origin main..."
git pull origin main
log "✓ Code updated"

# ── Step 2: Install dependencies ─────────────────────────────────────────────
section "Step 2/4 — Install dependencies"
export CI=true
npm ci --silent --no-audit
log "✓ Dependencies installed"

# ── Step 3: Run database migrations ──────────────────────────────────────────
section "Step 3/4 — Database migrations"
NODE_ENV=production npm run db:migrate
log "✓ Migrations complete"

# ── Step 4: Restart PM2 ──────────────────────────────────────────────────────
section "Step 4/4 — Restart PM2 process"

# Explicitly use sudo for pm2 as the server might have pm2 running under root
if sudo -n pm2 list --no-color | grep -q "$PM2_APP"; then
  sudo -n pm2 restart "$PM2_APP" --update-env || pm2 restart "$PM2_APP" --update-env
  log "✓ PM2 restarted"
else
  log "ℹ $PM2_APP not running — starting fresh..."
  sudo -n pm2 start ecosystem.config.js --env production || pm2 start ecosystem.config.js --env production
  log "✓ PM2 started"
fi

sudo -n pm2 save || pm2 save
log "✓ PM2 process list saved"

# ── Summary ───────────────────────────────────────────────────────────────────
section "✅ Deployment Successful"
log "App      : ${PM2_APP}"
log "Time     : $(date)"
log ""
log "Swagger docs: http://localhost:3000/api-docs"
