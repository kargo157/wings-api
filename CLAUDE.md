# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

# WINGS API — Claude Onboarding Guide

## What This Project Is

**WINGS API** is the Express.js backend for the WINGS poultry logistics platform.
It exposes a REST API consumed by the WINGS frontend (React/Vite).
It manages poultry farms, shop orders, deliveries, payment collections, and expenses.

- **Production API:** `https://wings-api.yellanti.in`
- **Local dev:** `http://localhost:3000`
- **API Docs (Swagger):** `http://localhost:3000/api-docs`

---

## Tech Stack

| Layer | Tool | Version |
|---|---|---|
| Framework | Express.js | 4.x |
| Language | JavaScript (Node.js) | 23.x |
| ORM | Sequelize | 6.x |
| Database | PostgreSQL (AWS Aurora) | 15.x |
| API Docs | Swagger UI + OpenAPI 3.0 | latest |
| Logging | Winston + Morgan | latest |
| Validation | Joi | 18.x |
| Security | Helmet + Rate Limiting | 8.x, 8.x |
| Testing | Jest + Supertest | 29.x, 6.x |
| Process Manager | PM2 | 6.x |
| Dev Reload | nodemon | 3.x |

---

## Local Setup

```bash
# Install dependencies
npm install

# Copy env and configure local DB
cp .env.example .env
# Edit .env with your local PostgreSQL credentials

# Run database migrations (creates all tables)
npm run db:migrate

# Seed the database with sample data
npm run db:seed

# Start dev server with auto-reload
npm run dev
# → http://localhost:3000
# → http://localhost:3000/api-docs (Swagger UI)
```

---

## Environment Variables

| Variable | Description | Example |
|---|---|---|
| `DB_HOST` | PostgreSQL host | `localhost` |
| `DB_PORT` | PostgreSQL port | `5432` |
| `DB_NAME` | Database name | `wings_local` |
| `DB_USER` | DB username | `postgres` |
| `DB_PASSWORD` | DB password | `postgres` |
| `DB_SSL` | Enable SSL (set `true` for RDS) | `false` |
| `DB_SSL_REJECT_UNAUTHORIZED` | Verify SSL cert | `false` |
| `NODE_ENV` | Environment | `development` |
| `PORT` | Server port | `3000` |
| `DB_TIMEZONE` | DB timezone | `+05:30` |
| `DB_POOL_MAX` | Max DB connections | `10` |
| `DB_POOL_MIN` | Min DB connections | `2` |
| `DB_LOGGING` | Log SQL queries | `true` |
| `CLIENT_URL` | Frontend URL (CORS) | `http://localhost:5173` |

For AWS Aurora/RDS production, set `DB_SSL=true` and use the cluster endpoint as `DB_HOST`.

**Test Database**: Tests use a separate database configured in `.env.test`. Create this file with the same structure but pointing to a test database (e.g., `wings_test`).

---

## NPM Scripts — What Each Does

### Server

| Script | Command | When to Use |
|---|---|---|
| `npm run dev` | `nodemon server.js` | Daily development — auto-restarts on file changes |
| `npm start` | `node server.js` | Run in production (no auto-restart) |

### Database — Migrations

Migrations create and modify database tables. Always run migrations before starting the server after a pull.

| Script | When to Use |
|---|---|
| `npm run db:migrate` | **Run after every pull** — applies any new pending migrations |
| `npm run db:migrate:status` | Check which migrations have run vs are pending |
| `npm run db:migrate:undo` | Roll back the last migration only |
| `npm run db:migrate:undo:all` | Roll back ALL migrations (drops all tables) |
| `npm run migration:create -- --name my-migration` | Scaffold a new empty migration file |

### Database — Seeders

Seeders populate the database with sample/test data. Only use on dev or a fresh DB.

| Script | When to Use |
|---|---|
| `npm run db:seed` | Populate all tables with sample data (fresh DB or after reset) |
| `npm run db:seed:undo` | Remove the last seeder's data |
| `npm run db:seed:undo:all` | Wipe all seeded data |
| `npm run seed:create -- --name my-seeder` | Scaffold a new empty seeder file |

### Database — Reset (Full Wipe & Rebuild)

| Script | When to Use |
|---|---|
| `npm run db:force-reset` | **Nuclear reset** — drops all tables + ENUMs, runs all migrations, then seeds. Single command to get a clean working DB. |

### Testing

Tests use Jest with integration and unit test suites. Tests run against a separate test database (`.env.test`).

| Script | When to Use |
|---|---|
| `npm test` | Run all tests (units + integration) with coverage report |
| `npm run test:watch` | Run tests in watch mode (re-run on file changes) |
| `npm run test:unit` | Run unit tests only (models, controllers, middleware) |
| `npm run test:integration` | Run integration tests only (API endpoint tests) |
| `npm run test:models` | Run only model-specific tests |
| `npm run test:controllers` | Run only controller-specific tests |
| `npm run test:api` | Run only API integration tests |
| `npm run test:coverage` | Generate coverage report |

**Important test behavior**: Tests automatically clear all database tables before each test to ensure clean isolation. This is intentional—do not try to preserve state between tests.

### PM2 — Production Process Manager

| Script | When to Use |
|---|---|
| `npm run pm2:start` | Start app via PM2 (keeps running after SSH disconnect) |
| `npm run pm2:start:prod` | Start with `NODE_ENV=production` |
| `npm run pm2:restart` | Restart running PM2 process |
| `npm run pm2:stop` | Stop PM2 process |
| `npm run pm2:delete` | Remove PM2 process entirely |
| `npm run pm2:logs` | Tail live PM2 logs |
| `npm run pm2:monit` | Open PM2 monitoring dashboard |

### AWS RDS Utilities

Only needed when connecting to AWS Aurora/RDS in production.

| Script | When to Use |
|---|---|
| `npm run rds:download-cert` | Download the AWS RDS CA certificate bundle |
| `npm run rds:test` | Quick test if RDS connection succeeds |
| `npm run rds:verify` | Full diagnostic — checks SSL, credentials, connectivity |

---

## Project Structure

```
wings-api/
├── app.js                    # Express app setup (middleware, routes, error handler)
├── server.js                 # Entry point — DB connect + start HTTP server
├── openapi.yaml              # OpenAPI 3.0 spec (Swagger docs source of truth)
├── config/
│   ├── config.js             # Sequelize env configs (dev/test/prod)
│   ├── database.js           # Sequelize instance (pooling, SSL, retry logic)
│   └── rds-ca-bundle.pem     # AWS RDS SSL certificate
├── controllers/              # Business logic — one file per domain
│   ├── userController.js
│   ├── vehicleController.js
│   ├── poultryFarmController.js
│   ├── henTypeController.js
│   ├── shopController.js
│   ├── orderController.js          # ShopOrder — complex vehicle/driver assignment
│   ├── deliveryController.js       # Delivery tracking + weight updates
│   ├── poultryOrderController.js   # Pricing logic (sinkage, billing amounts)
│   ├── deliveryRouteController.js  # Route planning + order assignment
│   ├── collectionController.js     # Payment collection (Shop/Vehicle sources)
│   ├── DeliveryExpenseController.js
│   ├── poultryStatsController.js   # Aggregated reporting
│   └── rateController.js           # Rates management (prices by hen type + date)
├── models/                   # Sequelize model definitions + associations
│   ├── index.js              # Loads all models and sets up associations
│   ├── User.js
│   ├── Vehicle.js
│   ├── PoultryFarm.js
│   ├── HenType.js
│   ├── Shop.js
│   ├── ShopOrder.js
│   ├── Delivery.js
│   ├── PoultryOrder.js
│   ├── Collection.js
│   ├── DeliveryExpense.js
│   ├── Rate.js               # Pricing record with date (unique), VENCOB, CTBTA, CPWA
│   └── RateDetail.js         # Nested pricing per hen type (rate + weight)
├── routes/                   # Express route definitions (thin — calls controllers)
│   ├── userRoutes.js
│   ├── vehicleRoutes.js
│   ├── poultryFarmRoutes.js
│   ├── henTypeRoutes.js
│   ├── shopRoutes.js
│   ├── orderRoutes.js
│   ├── deliveryRoutes.js
│   ├── poultryOrderRoutes.js
│   ├── deliveryRouteRoutes.js
│   ├── collectionRoutes.js
│   ├── deliveryExpenseRoutes.js
│   ├── poultryStatsRoutes.js
│   └── rateRoutes.js         # Rates CRUD with date uniqueness validation
├── migrations/               # Sequelize migrations (one per table/change)
├── seeders/                  # Sample data (mirrors migration order)
├── middleware/
│   ├── errorHandler.js       # Global error handler (Sequelize-aware)
│   └── validate.js           # Joi request validation middleware
├── tests/
│   ├── setup.js              # Jest setup — DB sync and cleanup
│   ├── testUtils.js          # Helper functions for creating test data
│   ├── units/                # Unit tests (models, controllers, middleware)
│   └── integration/          # Integration API tests
├── utils/
│   ├── ApiError.js           # Custom error class with statusCode
│   ├── catchAsync.js         # Wraps async controllers to catch rejections
│   ├── logger.js             # Winston logger (files + console)
│   ├── modelHelpers.js       # Enum normalization utilities
│   ├── poultryCalculations.js # Weight aggregation + order status updates
│   └── priceCalculations.js  # Order amount from daily Rates (chosen rate or Billing Price) × weight
├── scripts/
│   ├── force-db-reset.js     # Full DB wipe → migrate → seed
│   ├── downloadRdsCertificate.js
│   └── verifyRdsConnection.js
├── logs/                     # Auto-generated log files (git-ignored)
├── .env                      # Local credentials (git-ignored)
├── .env.example              # Template — copy to .env
├── .env.test                 # Test database configuration
├── ecosystem.config.js       # PM2 configuration
├── jest.config.js            # Jest test framework configuration
└── .sequelizerc              # Tells Sequelize-CLI where migrations/seeders live
```

---

## API Endpoints

| Method | Path | Description |
|---|---|---|
| `GET` | `/` | Health check |
| `GET` | `/api-docs` | Swagger UI |
| `GET/POST` | `/api/users` | List / create users |
| `GET/PUT/DELETE` | `/api/users/:id` | Get / update / delete user |
| `GET/POST` | `/api/vehicles` | List / create vehicles |
| `GET/POST` | `/api/poultry-farms` | List / create farms |
| `GET/POST` | `/api/hen-types` | Hen breed catalog |
| `GET/POST` | `/api/shops` | List / create shops |
| `GET/POST` | `/api/orders` | ShopOrders list / create |
| `GET/POST` | `/api/deliveries` | Deliveries list / create |
| `GET` | `/api/deliveries/summary` | Daily delivery summary by vehicle (grouped by shop order's `orderDate`) |
| `GET/POST` | `/api/poultry-orders` | Poultry orders list / create |
| `PATCH` | `/api/orders/bulk-assign-poultry` | Bulk assign poultry order code to multiple shop orders |
| `GET/POST` | `/api/delivery-routes` | Routes list / assign shops *(API exists; UI screen removed)* |
| `GET` | `/api/delivery-routes/available-orders` | Orders not yet assigned to a route *(API exists; UI screen removed)* |
| `GET` | `/api/delivery-routes/by-vehicle` | Deliveries grouped by vehicle *(API exists; UI screen removed)* |
| `GET/POST` | `/api/collections` | Collections overview / create payment |
| `GET` | `/api/collections/by-shop` | Collections grouped by shop |
| `GET` | `/api/collections/by-vehicle` | Collections grouped by vehicle |
| `GET/PUT` | `/api/collections/:id` | Update a collection record |
| `DELETE` | `/api/collections/:id` | Cancel (soft-delete) a collection record |
| `GET/POST` | `/api/delivery-expenses` | Expenses list / create |
| `GET/POST` | `/api/rates` | Rates list / create (date unique) |
| `GET/PUT/DELETE` | `/api/rates/:id` | Get / update / delete rate |
| `GET` | `/api/poultry-stats` | Aggregated poultry statistics |

Full interactive documentation at `/api-docs` (Swagger UI).

---

## Database Schema Overview

```
PoultryFarm ──< PoultryOrder >── Vehicle
                    │                └── DeliveryExpense
                    │
                    └──< ShopOrder >── Shop ──< Collection
                              │
                              └── Delivery

Rate ──< RateDetail >── HenType
```

| Table | Primary Key | Notes |
|---|---|---|
| `users` | INT (auto) | Soft delete (paranoid) |
| `vehicles` | INT (auto) | Soft delete (paranoid) |
| `hen_types` | INT (auto) | Lookup/catalog table; includes `avgWeightPerHen` |
| `poultry_farms` | INT (auto) | |
| `shops` | INT (auto) | Soft delete (paranoid) |
| `shop_orders` | UUID | Soft delete (paranoid) |
| `deliveries` | UUID | JSON field for hen delivery details |
| `poultry_orders` | INT (auto) | Virtual fields: sinkage, billing amounts |
| `collections` | UUID | Multi-source (Shop/Vehicle), multi-mode payments |
| `delivery_expenses` | UUID | Virtual fields: kmDifference, totalExpense |
| `rates` | INT (auto) | Date (unique), VENCOB, CTBTA, CPWA; soft delete |
| `rate_details` | INT (auto) | Nested by rate; henTypeId, tentativeRate, avgWeightPerHen |

---

## Vehicle Schema & Features (April 2026 Update)

### Vehicle Table Structure

The `vehicles` table stores fleet management data with multiple nested JSON fields:

```sql
CREATE TABLE vehicles (
  id INT PRIMARY KEY AUTO_INCREMENT,
  registrationNumber VARCHAR(50) UNIQUE,
  vehicleType ENUM('truck', 'van', 'pickup'),
  make VARCHAR(100),
  henCapacity INT,
  status ENUM('Active', 'Inactive', 'Maintenance'),
  
  -- Compliance & Maintenance Dates
  serviceDate DATE,
  insuranceDate DATE,
  fcDueDate DATE,
  taxDate DATE,
  pollutionDate DATE,
  permitDate DATE,
  
  -- JSON Fields
  permitByState JSONB,    -- State-wise permit expiry dates
  diesel JSONB,           -- Fuel refill history
  maintenance JSONB,      -- Service/repair records
  
  createdAt TIMESTAMP,
  updatedAt TIMESTAMP,
  deletedAt TIMESTAMP     -- Soft delete
);
```

### Permit Expiry by State (`permitByState`)

Stores state-wise permit expiry dates as JSON:

```json
{
  "AP": "2026-08-01",
  "TN": "2026-08-20",
  "KA": "2026-07-15"
}
```

**Features:**
- Multiple states per vehicle
- ISO 8601 date format (YYYY-MM-DD)
- Frontend supports add/edit/delete operations
- Validation: Ensure valid state codes (AP, AR, AS, etc.)

### Diesel Refill History (`diesel`)

Tracks fuel purchases and mileage for cost analysis:

```json
[
  {
    "date": "2026-02-01T10:00:00Z",
    "amount": 4200,           // Total amount paid in ₹
    "amountPerLiter": 95.50,  // Price per liter
    "vehicleKM": 45000        // Odometer reading
  }
]
```

**Calculated Metrics (Frontend):**
- **Total Liters**: `sum(amount / amountPerLiter)`
- **KM Traveled**: `max(vehicleKM) - min(vehicleKM)`
- **Average Mileage**: `KM Traveled / Total Liters` (km/L)

### Maintenance Records (`maintenance`)

Logs all service and repair work:

```json
[
  {
    "date": "2026-01-10",
    "price": 3500,
    "details": "Oil change + filter replacement"
  }
]
```

### Seed Data (April 2026)

6 test vehicles with comprehensive data:

| Vehicle | Registration | Type | Capacity | Diesel Entries | Avg Amount |
|---------|---|---|---|---|---|
| VH-1 | TN-20-TY-5171 | Truck | 2000 | 7 | ₹4,243 |
| VH-2 | TN-22-TY-5172 | Truck | 1500 | 6 | ₹3,383 |
| VH-3 | TN-24-TY-5173 | Van | 3000 | 7 | ₹5,736 |
| VH-4 | TN-26-TY-5174 | Truck | 2500 | 5 | ₹4,120 |
| VH-5 | TN-28-TY-5175 | Pickup | 1000 | 6 | ₹2,237 |
| VH-6 | TN-25-TY-5176 | Van | 2200 | 7 | ₹4,929 |

**Data includes:**
- 38 total diesel refill entries (Dec 2025 - Apr 2026)
- Progressive fuel prices (₹92.50 - ₹96.00 per liter)
- Realistic KM readings based on vehicle usage
- 3-4 maintenance records per vehicle

### Frontend Date Display (April 2026)

The frontend displays vehicle compliance dates with improved formatting and color coding for better scannability:

**Date Format:**
- Format: `DD MMM YYYY` on first line, remaining days on second line
- Examples:
  ```
  15 Jun 2026     09 Apr 2026    30 Apr 2026
  (47 days)       (9 days ago)   (1 day)
  ```

**Color Coding:**
- 🔴 **Red** (error.main) - Expired or overdue (days ≤ 0)
- 🟡 **Yellow** (warning.main) - Warning zone (1-30 days remaining)
- ⚪ **Gray** (text.secondary) - Safe (> 30 days remaining)

**Columns Updated:**
- Service Status
- Insurance Exp
- FC Due
- Tax Due
- Permit Exp
- Pollution Due

**New Column: Permit Exp by State**
- Shows all state-wise permit expiry dates from `permitByState` JSON
- Status icons: 🔴 expired, 🟡 warning (< 30 days), 🟢 ok (> 30 days)
- Example display:
  ```
  🟡 AP: 01 Aug 2026
  🟢 TN: 20 Aug 2026
  🔴 KA: 15 Apr 2026
  ```

**Implementation:**
- Utility: `src/utils/dateFormatters.ts` (React frontend only)
- Functions: `getDateDisplayInfo()`, `getDaysColor()`, `formatPermitByStateForDisplay()`
- Both desktop (DataGrid) and mobile (Card) views supported
- Handles both string and object types for `permitByState`

---

## Key Business Logic

### Order Amount Calculation (`priceCalculations.js`)

Bills are priced from the **daily Rates sheet** — never from the poultry order's purchase prices:

```
price = Rate(day)[henType][Shop.choosePrice]        # shop's chosen CTBTA/CPWA rate
      | Rate(day)[henType]['Billing Price']          # standard billing price otherwise
        (falls back to 'Tentative Price' while billing is not yet entered)

effective = price + Shop.additionalPrice             # when additionalPrice > 0
          | price − Shop.discountPrice               # otherwise

ShopOrder.amount = effective × totalDeliveredWeightKg   (clamped at 0)
```

- The rate day is the order's explicit `rateId`, else the linked poultry order's date, else the shop order's own `orderDate`.
- No rate published for the day / no detail for the hen type / zero price → `amount = null` (N/A — nothing billed).
- Triggered automatically when a Delivery is created/updated, and re-run for a whole day's orders whenever that day's Rate is created, updated, or deleted (`recalcOrderAmountsForDate`).

### Poultry Order Status Flow
```
Pending → Loaded → In Transit → Completed
```
Status is derived from how many linked ShopOrders have been delivered.
Updated automatically by `poultryCalculations.js`.

### Collections
- A collection can come from a **Shop** (direct payment) or from a **Vehicle** (driver hands over cash)
- Supports partial payments — multiple Collection records per ShopOrder
- Payment modes: Cash, UPI, Bank Transfer, Cheque, NEFT, RTGS, Other

---

## Request Validation Pattern

Use the `validate` middleware with Joi schemas to validate request params, query, and body:

```javascript
const { Router } = require('express');
const validate = require('../middleware/validate');
const Joi = require('joi');
const controller = require('../controllers/userController');

const router = Router();

router.post('/', validate({
    body: Joi.object().keys({
        username: Joi.string().required(),
        email: Joi.string().email().required(),
        role: Joi.string().valid('driver', 'manager', 'admin').required(),
    })
}), controller.createUser);

module.exports = router;
```

Validation errors automatically return a 400 response with detailed field messages via `errorHandler` middleware.

---

## Response Format

All API responses follow a consistent structure:

**Success Response (2xx)**:
```json
{
  "success": true,
  "data": { /* entity or array of entities */ },
  "count": 5
}
```

**Error Response (4xx, 5xx)**:
```json
{
  "success": false,
  "error": "ValidationError",
  "message": "Validation failed",
  "details": [
    { "field": "email", "message": "email is required" }
  ]
}
```

---

## Adding a New Feature (Typical Workflow)

1. Create migration: `npm run migration:create -- --name add-my-feature`
2. Write the migration `up` and `down` functions
3. Run it: `npm run db:migrate`
4. Add/update Sequelize model in `models/`
5. Register associations in `models/index.js`
6. Write controller in `controllers/`
7. Create route handler in `routes/` with Joi validation middleware
8. Register route in `app.js`
9. Update `openapi.yaml` with new endpoints and schemas
10. Add unit tests for models/controllers in `tests/units/`
11. Add integration tests for API endpoints in `tests/integration/api/`
12. Run `npm test` to verify tests pass

---

## Error Handling Pattern

All controllers use `catchAsync` + `ApiError`:

```javascript
const getUser = catchAsync(async (req, res) => {
    const user = await User.findByPk(req.params.id);
    if (!user) throw new ApiError(404, 'User not found');
    res.json({ success: true, data: user });
});
```

- `catchAsync` forwards any thrown error to the global `errorHandler` middleware
- `ApiError(statusCode, message)` produces structured JSON error responses
- Sequelize errors (validation, unique constraint, FK) are caught and formatted automatically

---

## Testing

### Test Structure

Tests are organized into two main categories:
- **Unit tests** (`tests/units/`) - Test individual components (models, controllers, middleware)
- **Integration tests** (`tests/integration/api/`) - End-to-end API tests

### Running Tests

```bash
# Run all tests with coverage
npm test

# Run tests in watch mode (re-run on file changes)
npm run test:watch

# Run only unit tests
npm run test:unit

# Run only integration tests
npm run test:integration

# Run specific test suites
npm run test:models
npm run test:controllers
npm run test:api

# Generate coverage report
npm run test:coverage
```

### Test Setup & Isolation

- **Setup file**: `tests/setup.js` initializes the test database before all tests
- **Test isolation**: All tables are automatically cleared before each test to ensure clean state
- **Test utilities**: `tests/testUtils.js` provides helpers like `createTestUser()`, `createTestUsers()`, and response validators
- **Test database**: Uses separate database specified in `.env.test`

### Example Test Pattern

```javascript
describe('User API - Integration Tests', () => {
  it('should create a user with valid data', async () => {
    const userData = { username: 'john', email: 'john@example.com', role: 'driver' };
    const response = await request(app).post('/api/users').send(userData);

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.username).toBe('john');
  });

  it('should reject invalid data', async () => {
    const response = await request(app).post('/api/users').send({ username: 'john' }); // Missing email

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });
});
```

---

## Recent Bug Fixes (2026-03-20)

### Delivery Summary Date Consistency (`deliveryController.js`)
**Problem:** The `getDeliverySummary` function anchored each shop order to its *parent poultry order's* date instead of the shop order's own `orderDate`. Orders placed today but linked to an older poultry order appeared under the old date.

**Fix:** Removed the `poDateMap` lookup entirely. Date key is now always derived directly from `order.orderDate`:
```javascript
// Before (broken):
const dateKey = poDateMap[order.poultryOrderCode] || new Date(order.orderDate).toISOString().slice(0, 10);

// After (fixed):
const dateKey = new Date(order.orderDate).toISOString().slice(0, 10);
```

### Collections Page Crash (`collectionController.js`)
**Problem:** The `collectionIncludes` array requested `phoneNumber` and `location` from the `shops` table. These columns were removed in a migration but the controller was never updated, causing a Postgres "column does not exist" error on every `GET /api/collections` call.

**Fix:** Removed the non-existent attributes from the Shop include:
```javascript
// Before (broken):
attributes: ['id', 'code', 'name', 'owner', 'phoneNumber', 'location']

// After (fixed):
attributes: ['id', 'code', 'name', 'owner']
```
The `shop` sub-object in the response was also cleaned up to remove references to the non-existent fields.

---

## Rates Feature (Recent Addition)

### Overview
The Rates module manages poultry pricing by date and hen type. Key requirements:
- **Date uniqueness**: A rate can only exist for one date (prevents duplicates)
- **Nested pricing**: Each rate contains multiple rate details (one per hen type)
- **Soft deletes**: Rate records are paranoid (soft delete with timestamps)

### Key Models & Controllers

**Rate.js**
- `date` (DATE, unique) — main identifying field
- `vencob`, `ctbta`, `cpwa` (DECIMAL) — three pricing parameters
- Associations: `hasMany RateDetail`, `timestamps: true`, `paranoid: true`

**RateDetail.js**
- `henTypeId` (FK to HenType)
- `tentativeRate`, `avgWeightPerHen` (DECIMAL, non-negative)
- Belongs to Rate and HenType
- No soft delete — depends on parent Rate

**rateController.js**
- `createRate` — validates date uniqueness, creates Rate + nested RateDetails in transaction
- `updateRate` — allows editing rate values, prevents date duplicates (excludes current record)
- `deleteRate` — soft delete cascades to RateDetails
- `getRates` — returns all with eager-loaded rateDetails
- `getRate` — single rate by ID with details

### Key Business Logic

**Date Uniqueness Check** (`rateController.js`)
```javascript
// Ignore time component — check only date part
const existingRate = await Rate.findOne({
    where: sequelize.where(
        sequelize.fn('DATE', sequelize.col('date')),
        '=',
        sequelize.fn('DATE', normalizedDate)
    )
});
if (existingRate) throw new ApiError(400, 'A rate already exists for this date');
```

**Transaction Support**
- Creates transaction for atomic operations
- If validation fails, entire operation rolls back
- RateDetails created within same transaction as Rate

**PostgreSQL Sequence Management**
- After seeding with explicit IDs, sequences go out of sync
- Seeders include `setval()` calls to reset sequences:
  ```sql
  SELECT setval('rates_id_seq', (SELECT MAX(id) FROM rates));
  SELECT setval('rate_details_id_seq', (SELECT MAX(id) FROM rate_details));
  ```

### Request/Response Format

**Create Rate** (POST `/api/rates`)
```json
{
  "date": "2026-03-14",
  "vencob": 128.50,
  "ctbta": 100.75,
  "cpwa": 118.25,
  "rateDetails": [
    { "henTypeId": 1, "tentativeRate": 128.50, "avgWeightPerHen": 2.50 },
    { "henTypeId": 2, "tentativeRate": 118.25, "avgWeightPerHen": 2.00 },
    { "henTypeId": 3, "tentativeRate": 100.75, "avgWeightPerHen": 1.80 }
  ]
}
```

**Response** (201 Created)
```json
{
  "success": true,
  "data": {
    "id": 1,
    "date": "2026-03-14",
    "vencob": 128.50,
    "ctbta": 100.75,
    "cpwa": 118.25,
    "rateDetails": [
      {
        "id": 1,
        "rateId": 1,
        "henTypeId": 1,
        "tentativeRate": 128.50,
        "avgWeightPerHen": 2.50,
        "henType": { "id": 1, "name": "Broiler", ... }
      },
      ...
    ],
    "createdAt": "2026-03-14T10:30:00Z",
    "updatedAt": "2026-03-14T10:30:00Z"
  }
}
```

### Testing
- **Unit tests**: `tests/units/models/Rate.test.js` — model validations
- **Integration tests**: `tests/integration/api/rates.test.js` — CRUD endpoints, date uniqueness

---

## Common Tasks

```bash
# Start dev server
npm run dev

# Check DB migration status
npm run db:migrate:status

# Apply new migrations after a pull
npm run db:migrate

# Full DB reset (wipe + migrate + seed)
npm run db:force-reset

# View live logs in production (PM2)
npm run pm2:logs

# Check Swagger docs
open http://localhost:3000/api-docs

# Run tests with coverage
npm test

# Run tests in watch mode
npm run test:watch
```

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

Rules:
- For codebase questions, first run `graphify query "<question>"` when graphify-out/graph.json exists. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
