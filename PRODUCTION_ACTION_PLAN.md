# Production Database Recovery - Action Plan

## Status
- ✅ Local: All 14 migrations + 12 seeders verified (syntax correct)
- ✅ All models load without errors
- ❌ Production: `/api/users` returning 500 (SequelizeDatabaseError)

## Root Cause Analysis
The production database is likely **missing migrations** or **schema is out of sync**.

---

## STEP 1: SSH to Production Server

```bash
ssh -i your-key.pem ubuntu@wings-api.yellanti.in
cd /path/to/wings-api
```

---

## STEP 2: Verify Current State

### 2a. Test database connection
```bash
psql -h $DB_HOST -U $DB_USER -d $DB_NAME -c "SELECT 1;"
```

**Expected:** `Output: 1` ✅

**If fails:** Check `$DB_HOST`, `$DB_USER`, `$DB_NAME` environment variables

---

### 2b. Check which tables exist
```bash
psql -h $DB_HOST -U $DB_USER -d $DB_NAME << EOF
\dt
EOF
```

**Expected:** See these tables:
```
public | users
public | vehicles
public | hen_types
public | poultry_farms
public | shops
public | shop_orders
public | deliveries
public | poultry_orders
public | collections
public | delivery_expenses
public | rates
public | rate_details
```

**If missing:** Go to STEP 3

---

### 2c. Check migration history
```bash
NODE_ENV=production npx sequelize-cli db:migrate:status
```

**Expected:** All 14 migrations with checkmark (✓)

**If missing migrations:** Go to STEP 3

---

## STEP 3: Run All Migrations

```bash
# Pull latest code first
git pull origin main

# Run all pending migrations
NODE_ENV=production npm run db:migrate

# Verify all ran successfully
NODE_ENV=production npx sequelize-cli db:migrate:status
```

**Watch for errors** — if a migration fails, note the name and error message.

---

## STEP 4: Seed Database (Optional)

Only if your database is empty:

```bash
NODE_ENV=production npm run db:seed
```

---

## STEP 5: Restart API

```bash
pm2 restart wings-api

# Watch logs for 10 seconds
sleep 2 && pm2 logs wings-api --lines 20
```

**Look for errors** in logs.

---

## STEP 6: Verify the Fix

```bash
curl https://wings-api.yellanti.in/api/users
```

**Expected response:**
```json
{
  "success": true,
  "count": X,
  "data": [...]
}
```

NOT:
```json
{
  "success": false,
  "error": "SequelizeDatabaseError"
}
```

---

## TROUBLESHOOTING

### Issue: Migration fails with "relation X does not exist"

**Cause:** Previous migration failed, leaving database in inconsistent state

**Fix:**
```bash
# Check which migration failed
NODE_ENV=production npx sequelize-cli db:migrate:status

# Undo the failed migration
NODE_ENV=production npx sequelize-cli db:migrate:undo

# Check logs for why it failed
pm2 logs wings-api --lines 50

# Try again
NODE_ENV=production npm run db:migrate
```

---

### Issue: "Cannot add foreign key constraint"

**Cause:** Referenced table doesn't exist yet

**Fix:**
This should be fixed in the updated migrations (13-create-rates.js runs before 14-update-shops-add-address-fields.js).

Try:
```bash
git pull origin main
NODE_ENV=production npm run db:migrate
```

---

### Issue: "duplicate migration X"

**Cause:** Was fixed in this PR

**Fix:**
```bash
git pull origin main
```

Check if you have old migration files like `20260314145624-,update-shops.js` or duplicate 011-*.js files. Delete them.

---

### Issue: Still failing after all steps

Collect diagnostics:
```bash
# Database state
psql -h $DB_HOST -U $DB_USER -d $DB_NAME -c "\d users"

# API logs
pm2 logs wings-api --lines 100

# Migration status
NODE_ENV=production npx sequelize-cli db:migrate:status
```

Share these outputs.

---

## Expected Files on Production

After pulling `git pull origin main`, you should have:

```
migrations/
├── 001-create-users.js
├── 002-create-vehicles.js
├── ...
├── 013-create-rates.js          ← NEW ORDER
└── 014-update-shops-add-address-fields.js

seeders/
├── 001-seed-users.js
├── ...
└── 012-seed-rate-details.js

PRODUCTION_SYNC.sh               ← NEW
DIAGNOSTIC.md                    ← NEW
PRODUCTION_ACTION_PLAN.md        ← YOU ARE HERE
```

---

## Questions?

Run the DIAGNOSTIC.md steps first to understand what's missing.
