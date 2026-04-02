#!/usr/bin/env bash
# =============================================================================
# WINGS API — EC2 Deployment Script
#
# PostgreSQL runs locally on this EC2 instance.
# UI is hosted separately on AWS Amplify.
# API → wings-api.yellanti.in  (Node.js + PM2, reverse-proxied by Nginx)
#
# Usage (run as ubuntu on the EC2 instance):
#   chmod +x deploy.sh
#   ./deploy.sh        # full first-time setup
#   ./deploy.sh update # pull latest code + migrate + restart (subsequent deploys)
# =============================================================================

set -euo pipefail

# ── Config ───────────────────────────────────────────────────────────────────
API_REPO="https://github.com/kargo157/wings-api.git"
API_DIR="$HOME/wings-api"
NGINX_CONF_SRC="$API_DIR/nginx.wings.conf"
NGINX_CONF_DEST="/etc/nginx/sites-available/wings-api"
NODE_VERSION="20"

GREEN='\033[0;32m'; YELLOW='\033[1;33m'; NC='\033[0m'
info()    { echo -e "${GREEN}[INFO]${NC}  $*"; }
warn()    { echo -e "${YELLOW}[WARN]${NC}  $*"; }
section() { echo -e "\n${GREEN}════ $* ════${NC}"; }

MODE="${1:-setup}"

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

    sudo systemctl enable postgresql
    sudo systemctl start postgresql

    # Read credentials from .env if it exists, otherwise use defaults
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

    # First-time: create .env from template and prompt to fill it in
    if [[ ! -f .env ]]; then
        warn ".env not found — copying from .env.local-postgres.example"
        cp .env.local-postgres.example .env
        warn "⚠  Edit $API_DIR/.env with your DB credentials and Amplify CLIENT_URL, then re-run."
        exit 1
    fi

    info "Running migrations..."
    npm run db:migrate

    info "Starting/restarting via PM2..."
    pm2 describe wings-api &>/dev/null \
        && pm2 restart wings-api \
        || npm run pm2:start:prod

    pm2 save
    info "API deployed ✓"
}

# =============================================================================
setup_nginx() {
    section "Configuring Nginx"

    sudo cp "$NGINX_CONF_SRC" "$NGINX_CONF_DEST"
    sudo ln -sf "$NGINX_CONF_DEST" /etc/nginx/sites-enabled/wings-api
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
        --non-interactive \
        --agree-tos \
        --redirect \
        -m admin@yellanti.in \
        || warn "Certbot failed — ensure the DNS A record for wings-api.yellanti.in points to this server's IP"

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
    setup)
        # Full first-time setup
        setup_system
        setup_postgres
        deploy_api
        setup_nginx
        setup_ssl
        setup_pm2_startup
        section "Done"
        info "API → https://wings-api.yellanti.in"
        info "UI  → AWS Amplify (managed separately)"
        ;;
    update)
        # Subsequent deploys — just pull, migrate, restart
        deploy_api
        ;;
    *)
        echo "Usage: $0 [setup|update]"
        exit 1
        ;;
esac
