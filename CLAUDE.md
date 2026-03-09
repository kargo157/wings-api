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

For AWS Aurora/RDS production, set `DB_SSL=true` and use the cluster endpoint as `DB_HOST`.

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
│   └── poultryStatsController.js   # Aggregated reporting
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
│   └── DeliveryExpense.js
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
│   └── poultryStatsRoutes.js
├── migrations/               # Sequelize migrations (one per table/change)
│   ├── 001-create-users.js
│   ├── 002-create-vehicles.js
│   ├── 003-create-hen-types.js
│   ├── 004-create-poultry-farms.js
│   ├── 005-create-shops.js
│   ├── 006-create-shop-orders.js
│   ├── 007-create-deliveries.js
│   ├── 008-create-poultry-orders.js
│   ├── 009-create-collections.js
│   └── 010-create-delivery-expenses.js
├── seeders/                  # Sample data (mirrors migration order)
│   ├── 001-seed-users.js
│   ├── 002-seed-vehicles.js
│   ├── 003-seed-hen-types.js
│   ├── 004-seed-poultry-farms.js
│   ├── 005-seed-shops.js
│   ├── 006-seed-poultry-orders.js
│   ├── 007-seed-shop-orders.js
│   ├── 008-seed-deliveries.js
│   ├── 009-seed-collections.js
│   └── 010-seed-delivery-expenses.js
├── middleware/
│   └── errorHandler.js       # Global error handler (Sequelize-aware)
├── utils/
│   ├── ApiError.js           # Custom error class with statusCode
│   ├── catchAsync.js         # Wraps async controllers to catch rejections
│   ├── logger.js             # Winston logger (files + console)
│   ├── modelHelpers.js       # Enum normalization utilities
│   ├── poultryCalculations.js # Weight aggregation + order status updates
│   └── priceCalculations.js  # Order amount = (billing - discount) × weight
├── scripts/
│   ├── force-db-reset.js     # Full DB wipe → migrate → seed
│   ├── downloadRdsCertificate.js
│   └── verifyRdsConnection.js
├── logs/                     # Auto-generated log files (git-ignored)
│   ├── combined.log
│   ├── error.log
│   └── database.log
├── .env                      # Local credentials (git-ignored)
├── .env.example              # Template — copy to .env
├── ecosystem.config.js       # PM2 configuration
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
| `GET` | `/api/deliveries/summary` | Daily delivery summary by vehicle |
| `GET/POST` | `/api/poultry-orders` | Poultry orders list / create |
| `GET/POST` | `/api/delivery-routes` | Routes list / assign shops |
| `GET` | `/api/delivery-routes/available-orders` | Orders not yet assigned to a route |
| `GET` | `/api/delivery-routes/by-vehicle` | Deliveries grouped by vehicle |
| `GET/POST` | `/api/collections` | Collections overview / create payment |
| `GET` | `/api/collections/by-shop` | Collections grouped by shop |
| `GET` | `/api/collections/by-vehicle` | Collections grouped by vehicle |
| `GET/POST` | `/api/delivery-expenses` | Expenses list / create |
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
```

| Table | Primary Key | Notes |
|---|---|---|
| `users` | INT (auto) | Soft delete (paranoid) |
| `vehicles` | INT (auto) | Soft delete (paranoid) |
| `hen_types` | INT (auto) | Lookup/catalog table |
| `poultry_farms` | INT (auto) | |
| `shops` | INT (auto) | Soft delete (paranoid) |
| `shop_orders` | UUID | Soft delete (paranoid) |
| `deliveries` | UUID | JSON field for hen delivery details |
| `poultry_orders` | INT (auto) | Virtual fields: sinkage, billing amounts |
| `collections` | UUID | Multi-source (Shop/Vehicle), multi-mode payments |
| `delivery_expenses` | UUID | Virtual fields: kmDifference, totalExpense |

---

## Key Business Logic

### Order Amount Calculation (`priceCalculations.js`)
```
ShopOrder.amount = (PoultryOrder.billingPrice - Shop.discountPrice) × totalDeliveredWeightKg
```
Triggered automatically when a Delivery is created/updated.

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

## Adding a New Feature (Typical Workflow)

1. Create migration: `npm run migration:create -- --name add-my-feature`
2. Write the migration `up` and `down` functions
3. Run it: `npm run db:migrate`
4. Add/update Sequelize model in `models/`
5. Register associations in `models/index.js`
6. Write controller in `controllers/`
7. Write route in `routes/`
8. Register route in `app.js`
9. Update `openapi.yaml` with new endpoints and schemas
10. Copy updated `openapi.yaml` to the frontend and run `npm run generate:api`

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
```
