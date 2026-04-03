#!/usr/bin/env bash
# =============================================================================
# Wings API — Post-Deployment Health Check
# =============================================================================
# Usage:
#   ./scripts/health-check.sh [api_base_url] [max_retries] [retry_delay_secs]
#
# Defaults:
#   api_base_url    = http://localhost:3000
#   max_retries     = 6
#   retry_delay     = 10
#
# Examples:
#   ./scripts/health-check.sh                                   # local default
#   ./scripts/health-check.sh https://wings-api.yellanti.in     # production URL
#   ./scripts/health-check.sh http://localhost:3000 5 5         # 5 retries, 5s
#
# Exits 0 on success, 1 on failure (all retries exhausted).
# =============================================================================

set -euo pipefail

API_BASE="${1:-http://localhost:3000}"
MAX_RETRIES="${2:-6}"
RETRY_DELAY="${3:-10}"
HEALTH_ENDPOINT="${API_BASE}/api/health"

# ── Helpers ───────────────────────────────────────────────────────────────────
log() { echo "[$(date '+%H:%M:%S')] $*"; }

# ── Main loop ─────────────────────────────────────────────────────────────────
log "Health check → ${HEALTH_ENDPOINT}"
log "Max retries  : ${MAX_RETRIES}"
log "Retry delay  : ${RETRY_DELAY}s"
echo ""

for ((attempt = 1; attempt <= MAX_RETRIES; attempt++)); do
  log "Attempt ${attempt}/${MAX_RETRIES}..."

  HTTP_STATUS=$(
    curl \
      --silent \
      --insecure \
      --location \
      --output /dev/null \
      --write-out "%{http_code}" \
      --max-time 15 \
      --connect-timeout 8 \
      "${HEALTH_ENDPOINT}" \
    2>/dev/null || echo "000"
  )

  if [[ "$HTTP_STATUS" =~ ^[23] ]]; then
    echo ""
    log "✅ Health check PASSED (HTTP ${HTTP_STATUS})"
    log "   API is live at: ${API_BASE}"
    exit 0
  fi

  log "✗ HTTP ${HTTP_STATUS} — not ready yet"

  if (( attempt < MAX_RETRIES )); then
    log "  Retrying in ${RETRY_DELAY}s..."
    sleep "$RETRY_DELAY"
  fi
done

echo ""
log "❌ Health check FAILED after ${MAX_RETRIES} attempts"
log "   Endpoint checked: ${HEALTH_ENDPOINT}"
log ""
log "Possible causes:"
log "  • PM2 process crashed — run: pm2 logs wings-api --lines 50"
log "  • Port not open      — run: ss -tlnp | grep 3000"
log "  • Nginx not routing  — run: sudo nginx -t && sudo systemctl status nginx"
log ""
log "Emergency rollback:"
log "  bash scripts/rollback.sh <backup_dir> <app_path>"

exit 1
