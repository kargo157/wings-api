# Database Schema Overview

## Table List

| Table | Purpose | Key Fields |
|-------|---------|-----------|
| users | System users (admins, managers, drivers) | id, username, email, role |
| vehicles | Delivery vehicles (vans, trucks) | id, registration, type, capacity |
| poultry_farms | Poultry suppliers | id, code, name, location |
| hen_types | Poultry type classifications | id, name, weight_range |
| shops | Customer shops/stores | id, code, name, city, zone |
| shop_orders | Customer purchase orders | id, code, shopCode, poultryOrderCode |
| poultry_orders | Farm supply orders | id, code, farmCode, quantity |
| deliveries | Delivery records | id, code, vehicleId, status |
| delivery_routes | Planned delivery routes | id, code, routeName |
| delivery_expenses | Driver expenses | id, deliveryId, type, amount |
| collections | Payment collections | id, orderCode, amount, status |
| rates | Pricing by hen type | id, date, rate_amount |
| rate_details | Rates per hen type | id, rateId, henTypeId |

## Relationships

```
users (1) ──→ (N) vehicles
         └──→ (N) deliveries

shops (1) ──→ (N) shop_orders
      └──→ (N) collections

poultry_farms (1) ──→ (N) poultry_orders

poultry_orders (1) ──→ (N) shop_orders

delivery_routes (1) ──→ (N) deliveries

deliveries (1) ──→ (N) delivery_expenses
        └──→ (N) collections

rates (1) ──→ (N) rate_details
     └──→ (N) hen_types
```

## Key Tables

### users
- **Stores:** System user accounts
- **Fields:** id (PK), username, email, password, role, createdAt, updatedAt
- **Roles:** admin, manager, driver, viewer
- **Indexes:** username (UNIQUE), email (UNIQUE)

### shops
- **Stores:** Customer shops
- **Fields:** id (PK), code (UNIQUE), name, city, zone, state, latitude, longitude
- **Constraints:** code is unique
- **Relationships:** 1:N with shop_orders and collections

### orders (shop_orders)
- **Stores:** Customer purchase orders
- **Fields:** id (PK), code (UNIQUE), shopCode (FK), poultryOrderCode (FK), quantity, totalPrice, status
- **Statuses:** Pending, Assigned, Delivered, Completed
- **Relationships:** links shops to poultry_orders

### poultry_orders
- **Stores:** Farm supply orders
- **Fields:** id (PK), code (UNIQUE), farmCode (FK), quantity, henTypeId (FK), deliveredWeight
- **Relationships:** 1:N with shop_orders

### deliveries
- **Stores:** Delivery records
- **Fields:** id (PK), code (UNIQUE), vehicleId (FK), routeId (FK), status, startTime, endTime
- **Statuses:** Scheduled, In-Progress, Completed, Cancelled
- **Relationships:** 1:N with delivery_expenses and collections

### collections
- **Stores:** Payment collection records
- **Fields:** id (PK), orderCode (FK), amount, status, collectionDate, source
- **Sources:** Shop, Vehicle (driver)
- **Statuses:** Pending, Collected, Verified

### rates
- **Stores:** Daily pricing rates
- **Fields:** id (PK), date (UNIQUE per day), basePriceVencob, basePriceCTBTA, basePriceCPWA
- **Relationships:** 1:N with rate_details

## Constraints

- **Primary Keys:** All tables have `id` as PRIMARY KEY
- **Foreign Keys:** Enforce referential integrity
- **UNIQUE:** code fields on orders, deliveries, shops, etc.
- **NOT NULL:** Essential fields like code, name, amount
- **CHECK:** Status values must be from allowed enum set
- **DEFAULT:** timestamps default to CURRENT_TIMESTAMP

## Migrations

Migrations are timestamped files in `migrations/` folder:

```
001-create-users.js
002-create-shops.js
003-create-orders.js
004-create-deliveries.js
...
```

Run migrations with:
```bash
npm run db:migrate      # Apply pending migrations
npm run db:migrate:undo # Revert last migration
```

## Indexes

Performance indexes on frequently queried columns:

- users: username, email
- shops: code, city, zone
- shop_orders: code, shopCode, status
- poultry_orders: code, farmCode
- deliveries: code, status, date
- collections: orderCode, status, date

## Common Queries

### Get shop with all orders and collections

```javascript
Shop.findByPk(shopId, {
  include: [
    { model: ShopOrder },
    { model: Collection }
  ]
});
```

### Get delivery with route and expenses

```javascript
Delivery.findByPk(deliveryId, {
  include: [
    { model: DeliveryRoute },
    { model: DeliveryExpense },
    { model: Vehicle }
  ]
});
```

### Get daily totals by shop

```javascript
Collection.findAll({
  attributes: [
    'shopCode',
    [sequelize.fn('sum', sequelize.col('amount')), 'total']
  ],
  group: ['shopCode']
});
```

---

See [[Models]] for Sequelize model definitions.
