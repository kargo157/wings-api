#!/bin/bash

# PRODUCTION DATABASE SYNC SCRIPT
# This script syncs the database with all migrations and seeds
# Run this on your production server after deploying

set -e  # Exit on any error

echo "=========================================="
echo "WINGS API - Production Database Sync"
echo "=========================================="
echo ""

# Set environment
export NODE_ENV=production

# 1. Check database connection
echo "1. Testing database connection..."
if ! psql -h $DB_HOST -U $DB_USER -d $DB_NAME -c "SELECT 1;" > /dev/null 2>&1; then
  echo "❌ Database connection failed!"
  echo "Check DB_HOST, DB_USER, DB_NAME, DB_PASSWORD environment variables"
  exit 1
fi
echo "✅ Database connection successful"
echo ""

# 2. Show current migration status
echo "2. Current migration status:"
npx sequelize-cli db:migrate:status
echo ""

# 3. Run pending migrations
echo "3. Running pending migrations..."
npx sequelize-cli db:migrate
echo "✅ Migrations completed"
echo ""

# 4. Show updated migration status
echo "4. Updated migration status:"
npx sequelize-cli db:migrate:status
echo ""

# 5. Seed the database (optional - only if DB is empty)
echo "5. Would you like to run seeders? (y/n)"
read -r SEED_RESPONSE
if [[ "$SEED_RESPONSE" == "y" || "$SEED_RESPONSE" == "Y" ]]; then
  echo "Running seeders..."
  npx sequelize-cli db:seed:all
  echo "✅ Seeders completed"
else
  echo "⏭️  Skipped seeders"
fi
echo ""

# 6. Restart the API server
echo "6. Restarting API server..."
if command -v pm2 &> /dev/null; then
  pm2 restart wings-api
  echo "✅ PM2 restart successful"
else
  echo "⚠️  PM2 not found, please restart manually with: systemctl restart wings-api"
fi
echo ""

echo "=========================================="
echo "✅ Production sync complete!"
echo "=========================================="
echo ""
echo "Test the API:"
echo "  curl https://wings-api.yellanti.in/api/orders"
