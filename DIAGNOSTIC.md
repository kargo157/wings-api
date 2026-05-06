# Production Database Diagnostic Guide

## Quick Diagnosis on Production Server

Run these commands to identify the issue:

### 1. Test Database Connection
```bash
psql -h $DB_HOST -U $DB_USER -d $DB_NAME -c "SELECT 1;"
```

### 2. Check if tables exist
```bash
psql -h $DB_HOST -U $DB_USER -d $DB_NAME << EOF
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;
EOF
```

Expected tables (should see all these):
- users
- vehicles
- hen_types
- poultry_farms
- shops
- shop_orders
- deliveries
- poultry_orders
- collections
- delivery_expenses
- rates
- rate_details
- sequelizemeta (tracks migrations)

### 3. Check which migrations have run
```bash
cd /path/to/wings-api
NODE_ENV=production npx sequelize-cli db:migrate:status
```

Should show all 14 migrations with checkmark (✓).

### 4. Check users table structure
```bash
psql -h $DB_HOST -U $DB_USER -d $DB_NAME << EOF
\d users
EOF
```

Should have these columns:
- id
- username
- firstName
- lastName
- email
- phone
- role (ENUM)
- status (ENUM)
- createdAt
- updatedAt
- deletedAt

### 5. If tables are missing:

Run migrations:
```bash
cd /path/to/wings-api
NODE_ENV=production npm run db:migrate
```

Then seed (if DB is empty):
```bash
NODE_ENV=production npm run db:seed
```

Then restart:
```bash
pm2 restart wings-api
```

### 6. Test the endpoint
```bash
curl https://wings-api.yellanti.in/api/users
```

Should return:
```json
{
  "success": true,
  "count": X,
  "data": [...]
}
```

---

## If Still Failing

Check the API logs:
```bash
pm2 logs wings-api --lines 100
```

Look for specific error. Common issues:
- `relation "users" does not exist` → migrations didn't run
- `column "columnName" does not exist` → migration ran partially
- `connection refused` → database not accessible
- `FATAL: remaining connection slots are reserved` → too many connections
