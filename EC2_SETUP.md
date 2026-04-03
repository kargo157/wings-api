# WINGS API — EC2 Setup Guide

PostgreSQL runs on the same EC2 instance. UI is hosted on AWS Amplify.

---

## Prerequisites

- EC2 instance running **Ubuntu 22.04 LTS**
- Repository already cloned on the instance
- Nginx installed and running
- Domain `wings-api.yellanti.in` pointing to the EC2 public IP

---

## Step 1 — Install Node.js

```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs
node -v   # should print v20.x.x
```

---

## Step 2 — Install PM2

```bash
sudo npm install -g pm2
```

---

## Step 3 — Install PostgreSQL

```bash
sudo apt update
sudo apt install -y postgresql postgresql-contrib
sudo systemctl enable postgresql
sudo systemctl start postgresql
```

---

## Step 4 — Create Database User and Database

```bash
sudo -u postgres psql
```

Run these inside psql (each line separately):

```sql
CREATE USER wings WITH PASSWORD 'your_strong_password';
CREATE DATABASE wings_production OWNER wings;
\q
```

---

## Step 5 — Configure Environment Variables

```bash
cd ~/wings-api
cp .env.example .env
nano .env
```

Set the following values:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=wings_production
DB_USER=wings
DB_PASSWORD=your_strong_password
DB_SSL=false
DB_SSL_REJECT_UNAUTHORIZED=false

NODE_ENV=production
PORT=3000

CLIENT_URL=https://your-app.amplifyapp.com

DB_TIMEZONE=+05:30
DB_POOL_MAX=10
DB_POOL_MIN=2
DB_LOGGING=false
```

Save: `Ctrl + O` → `Enter` → `Ctrl + X`

---

## Step 6 — Install Dependencies

```bash
cd ~/wings-api
npm install
```

---

## Step 7 — Run Migrations

```bash
npm run db:migrate
```

To also seed sample data (optional, dev/staging only):

```bash
npm run db:seed
```

To wipe and rebuild the DB from scratch:

```bash
npm run db:force-reset
```

---

## Step 8 — Start the API with PM2

```bash
npm run pm2:start:prod
```

Make PM2 survive reboots:

```bash
pm2 save
pm2 startup
# Copy and run the command that pm2 startup prints
```

---

## Step 9 — Configure Nginx (Reverse Proxy)

```bash
sudo nano /etc/nginx/sites-available/wings-api
```

Paste the following:

```nginx
server {
    listen 80;
    server_name wings-api.yellanti.in;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl;
    server_name wings-api.yellanti.in;

    ssl_certificate     /etc/letsencrypt/live/wings-api.yellanti.in/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/wings-api.yellanti.in/privkey.pem;
    include             /etc/letsencrypt/options-ssl-nginx.conf;
    ssl_dhparam         /etc/letsencrypt/ssl-dhparams.pem;

    location / {
        proxy_pass         http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header   Upgrade    $http_upgrade;
        proxy_set_header   Connection 'upgrade';
        proxy_set_header   Host       $host;
        proxy_set_header   X-Real-IP  $remote_addr;
        proxy_set_header   X-Forwarded-For   $proxy_add_x_forwarded_for;
        proxy_set_header   X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    access_log /var/log/nginx/wings-api.access.log;
    error_log  /var/log/nginx/wings-api.error.log;
}
```

Enable it:

```bash
sudo ln -s /etc/nginx/sites-available/wings-api /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

---

## Step 10 — SSL Certificate (Let's Encrypt)

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d wings-api.yellanti.in
```

Follow the prompts. Certbot will automatically update your Nginx config for HTTPS.

---

## Verify

```bash
# Check API is running
curl http://localhost:3000/

# Check PM2 status
pm2 status

# Check logs
pm2 logs wings-api

# Open Swagger docs
# https://wings-api.yellanti.in/api-docs
```

---

## Subsequent Deploys

When you push new code and want to deploy:

```bash
cd ~/wings-api
git pull
npm install
npm run db:migrate
pm2 restart wings-api
```
