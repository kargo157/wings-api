# Seed Data Cleanup & UI Improvements - Implementation Plan

## Phase 1: Clean Seed Data

### Keep (Update for Better Readability):
1. ✅ Users (001-seed-users.js) - Admin, Manager, Drivers
2. ✅ Vehicles (002-seed-vehicles.js) - Sample vehicles  
3. ✅ Hen Types (003-seed-hens.js) - Chicken types

### Remove (User will add manually):
4. ❌ Poultry Farms (004-seed-poultry.js)
5. ❌ Shops (005-seed-shops.js)
6. ❌ Poultry Orders (006-seed-poult ry-orders.js)
7. ❌ Shop Orders (007-seed-shop-orders.js)
8. ❌ Deliveries (008-seed-deliveries.js)

## Phase 2: Update Existing Seeders

### 001-seed-users.js
- Add more drivers (3-4 drivers total)
- Clear, professional naming
- Add phone numbers for all

### 002-seed-vehicles.js
- Add 4-5 vehicles
- Different types and capacities
- Clear identification

### 003-seed-hens.js
- Keep simple and clean
- Standard types only

## Phase 3: UI Improvements

### Navigation Flow
1. **Shop Orders** → Create/View shop orders
2. **Poultry Orders** → Create poultry order, see available vehicles
3. **Delivery Routes** → Assign shop orders to poultry order vehicles
4. **Delivery** → Complete actual deliveries

### UI Fixes Needed
1. Ensure all data displays correctly in tables
2. Fix any missing fields or undefined displays
3. Improve form labels and validation messages
4. Add helpful tooltips and instructions
5. Ensure responsive layouts

### Component Updates
1. **ShopOrders** - Clear display, easy to create
2. **PoultryOrders** - Show vehicle assignment clearly
3. **DeliveryRoutes** - Improve assignment UI
4. **Delivery** - Clear completion workflow

## Implementation Steps

1. Delete old seed files (004-008)
2. Update users seeder with more drivers
3. Update vehicles seeder with more vehicles
4. Test database reset and reseed
5. Review and fix UI display issues
6. Update component labels and messaging
7. Test complete workflow
