# Migration Workflow for Initial Development

## Rule: One Migration Per Model

- 001-create-users.js → Users table
- 002-create-vehicles.js → Vehicles table
- 003-create-hen-types.js → HenTypes table
- 004-create-poultry-farms.js → PoultryFarms table
- 005-create-shops.js → Shops table
- 006-create-rates.js → Rates table
- 007-create-shop-orders.js → ShopOrders table
- 008-create-deliveries.js → Deliveries table
- 009-create-poultry-orders.js → PoultryOrders table
- 010-create-collections.js → Collections table
- 011-create-delivery-expenses.js → DeliveryExpenses table
- 012-create-driver-settlements.js → DriverSettlements table
- 013-create-rate-names.js → RateNames table

## When You Change a Schema

### Example: Add a field to Shops

1. **Edit the migration file** (005-create-shops.js):
   ```javascript
   // Add new field in up() function
   await queryInterface.addColumn('shops', 'newField', {...})
   
   // Remove in down() function
   await queryInterface.removeColumn('shops', 'newField')
   ```

2. **Apply the change**:
   ```bash
   npm run db:force-reset
   ```
   This clears the database and re-runs ALL migrations with your changes.

## DO NOT:
- ❌ Create new migration files like `20260716-add-field-to-shops.js`
- ❌ Keep interim migrations that contradict each other
- ❌ Create migrations for small tweaks

## DO:
- ✅ Edit the existing migration for that model
- ✅ Use force-reset to apply changes
- ✅ Keep one clear file per table
