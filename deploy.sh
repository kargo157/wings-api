#!/usr/bin/env bash
# =============================================================================
# WINGS — EC2 Deployment Script
#
# PostgreSQL runs locally on this EC2 instance.
# API  →  wings-api.yellanti.in  (Node.js + PM2, reverse-proxied by Nginx)
# UI   →  wings.yellanti.in      (React static build, served by Nginx)
#
# Usage (run as ubuntu on the EC2 instance):
#   chmod +x deploy.sh
#   ./deploy.sh          # full first-time setup
#   ./deploy.sh api      # redeploy API only
#   ./deploy.sh ui       # redeploy UI only
# =============================================================================

set -euo pipefail

# ── Config ───────────────────────────────────────────────────────────────────
API_REPO="https://github.com/kargo157/wings-api.git"
UI_REPO="https://github.com/kargo157/wings.git"
API_DIR="$HOME/wings-api"
UI_DIR="$HOME/wings"
UI_SERVE_DIR="/var/www/wings"
NGINX_CONF_SRC="$API_DIR/nginx.wings.conf"
NGINX_CONF_DEST="/etc/nginx/sites-available/wings"
NODE_VERSION="20"
API_URL="https://wings-api.yellanti.in"

GREEN='\033[0;32m'; YELLOW='\033[1;33m'; RED='\033[0;31m'; NC='\033[0m'
info()    { echo -e "${GREEN}[INFO]${NC}  $*"; }
warn()    { echo -e "${YELLOW}[WARN]${NC}  $*"; }
section() { echo -e "\n${GREEN}════ $* ════${NC}"; }

# ── Mode ─────────────────────────────────────────────────────────────────────
MODE="${1:-all}"

# =============================================================================
setup_system() {
    section "System packages"
    sudo apt-get update -y
    sudo apt-get install -y git curl nginx postgresql postgresql-contrib

    # Node.js
    if ! command -v node &>/dev/null; then
        info "Installing Node.js $NODE_VERSION..."
        curl -fsSL "https://deb.nodesource.com/setup_${NODE_VERSION}.x" | sudo -E bash -
        sudo apt-get install -y nodejs
    else
        info "Node.js $(node -v) already installed"
    fi

    # PM2
    if ! command -v pm2 &>/dev/null; then
        info "Installing PM2..."
        sudo npm install -g pm2
    else
        info "PM2 $(pm2 -v) already installed"
    fi
}

# =============================================================================
setup_postgres() {
    section "PostgreSQL (local)"

    # Start and enable postgres
    sudo systemctl enable postgresql
    sudo systemctl start postgresql

    # Create DB user + database if they don't exist
    # Reads DB_USER, DB_PASSWORD, DB_NAME from .env
    if [[ -f "$API_DIR/.env" ]]; then
        export $(grep -v '^#' "$API_DIR/.env" | xargs)
    fi

    DB_USER="${DB_USER:-wings}"
    DB_PASSWORD="${DB_PASSWORD:-wings_secret}"
    DB_NAME="${DB_NAME:-wings_production}"

    sudo -u postgres psql -tc "SELECT 1 FROM pg_roles WHERE rolname='${DB_USER}'" \
        | grep -q 1 \
        || sudo -u postgres psql -c "CREATE USER ${DB_USER} WITH PASSWORD '${DB_PASSWORD}';"

    sudo -u postgres psql -tc "SELECT 1 FROM pg_database WHERE datname='${DB_NAME}'" \
        | grep -q 1 \
        || sudo -u postgres psql -c "CREATE DATABASE ${DB_NAME} OWNER ${DB_USER};"

    info "PostgreSQL ready: ${DB_NAME} @ localhost"
}

# =============================================================================
deploy_api() {
    section "Deploying wings-api"

    if [[ -d "$API_DIR" ]]; then
        info "Pulling latest code..."
        git -C "$API_DIR" pull
    else
        info "Cloning wings-api..."
        git clone "$API_REPO" "$API_DIR"
    fi

    cd "$API_DIR"
    info "Installing dependencies..."
    npm ci --omit=dev

    # Create .env if missing
    if [[ ! -f .env ]]; then
        warn ".env not found — copying from .env.local-postgres.example"
        cp .env.local-postgres.example .env
        warn "⚠  Edit $API_DIR/.env with your DB credentials, then re-run deploy."
        exit 1
    fi

    info "Running migrations..."
    npm run db:migrate

    info "Starting/restarting API via PM2..."
    pm2 describe wings-api &>/dev/null \
        && pm2 restart wings-api \
        || npm run pm2:start:prod

    pm2 save
    info "API deployed ✓"
}

# =============================================================================
deploy_ui() {
    section "Deploying wings UI"

    if [[ -d "$UI_DIR" ]]; then
        info "Pulling latest code..."
        git -C "$UI_DIR" pull
    else
        info "Cloning wings..."
        git clone "$UI_REPO" "$UI_DIR"
    fi

    cd "$UI_DIR"
    info "Installing dependencies..."
    npm ci

    # Write production .env if missing
    if [[ ! -f .env.production ]]; then
        info "Writing .env.production..."
        echo "VITE_API_URL=${API_URL}" > .env.production
    fi

    info "Building UI..."
    npm run build

    info "Publishing to ${UI_SERVE_DIR}..."
    sudo mkdir -p "$UI_SERVE_DIR"
    sudo rsync -a --delete dist/ "$UI_SERVE_DIR"/
    sudo chown -R www-data:www-data "$UI_SERVE_DIR"

    info "UI deployed ✓"
}

# =============================================================================
setup_nginx() {
    section "Configuring Nginx"

    sudo cp "$NGINX_CONF_SRC" "$NGINX_CONF_DEST"

    # Enable site
    sudo ln -sf "$NGINX_CONF_DEST" /etc/nginx/sites-enabled/wings
    sudo rm -f /etc/nginx/sites-enabled/default

    sudo nginx -t
    sudo systemctl reload nginx
    info "Nginx configured ✓"
}

# =============================================================================
setup_ssl() {
    section "SSL (Let's Encrypt)"

    if ! command -v certbot &>/dev/null; then
        sudo apt-get install -y certbot python3-certbot-nginx
    fi

    sudo certbot --nginx \
        -d wings-api.yellanti.in \
        -d wings.yellanti.in \
        --non-interactive \
        --agree-tos \
        --redirect \
        -m admin@yellanti.in \
        || warn "Certbot failed — ensure DNS A records point to this server's IP"

    info "SSL configured ✓"
}

# =============================================================================
setup_pm2_startup() {
    section "PM2 startup (survive reboots)"
    pm2 startup | tail -1 | sudo bash || true
    pm2 save
    info "PM2 startup configured ✓"
}

# ── Run ──────────────────────────────────────────────────────────────────────
case "$MODE" in
    api)
        deploy_api
        ;;
    ui)
        deploy_ui
        setup_nginx
        ;;
    all)
        setup_system
        setup_postgres
        deploy_api
        deploy_ui
        setup_nginx
        setup_ssl
        setup_pm2_startup
        section "Done"
        info "API → https://wings-api.yellanti.in"
        info "UI  → https://wings.yellanti.in"
        ;;
    *)
        echo "Usage: $0 [all|api|ui]"
        exit 1
        ;;
esac
