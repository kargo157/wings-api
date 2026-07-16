# Comprehensive Database Migration Audit
## WINGS API — Migration vs Sequelize Model Comparison

**Date**: 2026-07-16  
**Scope**: All 15 database migrations and 13 models  
**Status**: 🔴 **4 CRITICAL issues found | 6 MODERATE issues found | 3 MINOR issues found**

---

## Executive Summary

### Critical Issues (Action Required IMMEDIATELY)
1. **User.phone** — Migration allows null, Model forbids it
2. **HenType.rates** — Default value array mismatch (1 vs 2 items)
3. **Shop.choosePrice** — Migration uses STRING, Model uses ENUM
4. **Delivery.henDeliveries & ShopOrder.orderDetails** — String vs Array default values

### Moderate Issues (Should Fix)
1. **Shop choosePrice** — ENUM constraint not enforced at DB level
2. **DeliveryExpense.id** — UUID generation method inconsistency
3. **DeliveryExpense.poultryOrderId** — Unique constraint exists in migration but not enforced in model
4. **RateDetail timestamps** — Incomplete: missing paranoid flag documentation
5. **Collection** — Missing soft-delete (paranoid: true)
6. **Delivery** — Missing soft-delete (paranoid: true)

### Minor Issues (Nice to Have)
1. **String length specifications** — Some migrations specify max lengths, models don't
2. **Timestamp defaultValue syntax** — Inconsistent use of Sequelize.literal('CURRENT_TIMESTAMP') vs DataTypes.NOW
3. **JSON defaultValue types** — String vs actual JSON objects

---

## Detailed Audit Tables

### 1. USER TABLE
**Migration**: `001-create-users.js`  
**Model**: `models/User.js`

| Field | Migration Type | Model Type | Migration allowNull | Model allowNull | Migration default | Model default | MATCH? | Issue |
|-------|---|---|---|---|---|---|---|---|
| id | INTEGER pk, auto | INTEGER pk, auto | false | (not explicit) | (auto) | (auto) | ✓ | None |
| firstName | STRING(100) | STRING | false | false | (none) | (none) | ✓ | Model omits size limit |
| lastName | STRING(100) | STRING | false | false | (none) | (none) | ✓ | Model omits size limit |
| email | STRING(255), unique | STRING, unique | false | false | (none) | (none) | ✓ | Model omits size limit |
| phone | STRING(20) | STRING | **TRUE** | **FALSE** | (none) | (none) | ❌ | **CRITICAL: Constraint mismatch** |
| role | ENUM (6 values), default 'driver' | STRING w/ validation | false | false | 'driver' | 'driver' | ❌ | Type mismatch: ENUM vs STRING |
| status | ENUM('Active', 'Inactive') | ENUM('Active', 'Inactive') | false | false | 'Active' | 'Active' | ✓ | None |
| createdAt | DATE w/ CURRENT_TIMESTAMP | (auto by timestamps: true) | false | (none) | CURRENT_TIMESTAMP | (auto) | ⚠️ | Default syntax differs |
| updatedAt | DATE w/ CURRENT_TIMESTAMP | (auto by timestamps: true) | false | (none) | CURRENT_TIMESTAMP | (auto) | ⚠️ | Default syntax differs |
| deletedAt | DATE | (auto by paranoid: true) | TRUE | (none) | (none) | (none) | ✓ | Soft delete |

**Status**: 🔴 **CRITICAL**  
**Issues**:
- **Line 26-27 (Migration) vs Line 40 (Model)**: `phone` has opposite allowNull constraints
- **Line 30-32 (Migration) vs Line 43-49 (Model)**: `role` is ENUM in migration but STRING with validation in model
- Missing size limits on VARCHAR fields

**Fix Required**: 
```javascript
// User.js - Line 39-41: CHANGE FROM
phone: {
  type: DataTypes.STRING,
  allowNull: false,
},
// TO:
phone: {
  type: DataTypes.STRING,
  allowNull: true,  // MATCH MIGRATION
},
```

---

### 2. VEHICLE TABLE
**Migration**: `002-create-vehicles.js`  
**Model**: `models/Vehicle.js`

| Field | Migration Type | Model Type | Migration allowNull | Model allowNull | Migration default | Model default | MATCH? | Issue |
|-------|---|---|---|---|---|---|---|---|
| id | INTEGER pk, auto | INTEGER pk, auto | false | (not explicit) | (auto) | (auto) | ✓ | None |
| registrationNumber | STRING(50), unique | STRING, unique | false | false | (none) | (none) | ✓ | Model omits size limit |
| vehicleType | ENUM(3 values) | STRING w/ validation | false | false | 'pickup' | 'pickup' | ❌ | Type mismatch: ENUM vs STRING |
| make | STRING(100) | STRING | TRUE | TRUE | (none) | (none) | ✓ | None |
| henCapacity | INTEGER, default 0 | INTEGER, default 0 | false | false | 0 | 0 | ✓ | None |
| purchaseYear | INTEGER | INTEGER | TRUE | TRUE | (none) | (none) | ✓ | None |
| status | ENUM(3 values) | ENUM(3 values) | false | false | 'Active' | 'Active' | ✓ | None |
| serviceDate | DATE | DATE | TRUE | TRUE | (none) | (none) | ✓ | None |
| insuranceDate | DATE | DATE | TRUE | TRUE | (none) | (none) | ✓ | None |
| fcDueDate | DATE | DATE | TRUE | TRUE | (none) | (none) | ✓ | None |
| taxDate | DATE | DATE | TRUE | TRUE | (none) | (none) | ✓ | None |
| permitDate | DATE | DATE | TRUE | TRUE | (none) | (none) | ✓ | None |
| pollutionDate | DATE | DATE | TRUE | TRUE | (none) | (none) | ✓ | None |
| permitByState | JSON, default {} | JSON, default {} | TRUE | TRUE | {} | {} | ✓ | None |
| diesel | JSON, default [] | JSON, default [] | TRUE | TRUE | [] | [] | ✓ | None |
| maintenance | JSON, default [] | JSON, default [] | TRUE | TRUE | [] | [] | ✓ | None |
| avgMileage | DECIMAL(5,2) | DECIMAL(5,2) | TRUE | TRUE | (none) | (none) | ✓ | None |
| createdAt | DATE w/ CURRENT_TIMESTAMP | (auto) | false | (none) | CURRENT_TIMESTAMP | (auto) | ⚠️ | Default syntax |
| updatedAt | DATE w/ CURRENT_TIMESTAMP | (auto) | false | (none) | CURRENT_TIMESTAMP | (auto) | ⚠️ | Default syntax |
| deletedAt | DATE | (auto by paranoid) | TRUE | (none) | (none) | (none) | ✓ | Soft delete |

**Status**: ⚠️ **MODERATE**  
**Issues**:
- **Line 18-20 (Migration) vs Line 21-27 (Model)**: `vehicleType` is ENUM in migration but STRING with validation in model
- Model adds validators for business logic (min: 0 for henCapacity, validation for diesel/maintenance arrays)

**Fix**: Type consistency (ENUM vs STRING is a design choice, but should be consistent)

---

### 3. HEN_TYPES TABLE
**Migration**: `003-create-hen-types.js`  
**Model**: `models/HenType.js`

| Field | Migration Type | Model Type | Migration allowNull | Model allowNull | Migration default | Model default | MATCH? | Issue |
|-------|---|---|---|---|---|---|---|---|
| id | INTEGER pk, auto | INTEGER pk, auto | false | (not explicit) | (auto) | (auto) | ✓ | None |
| code | STRING(50), unique | STRING, unique | false | false | (none) | (none) | ✓ | Model omits size limit |
| name | STRING(100) | STRING | false | false | (none) | (none) | ✓ | Model omits size limit |
| description | TEXT | TEXT | TRUE | TRUE | (none) | (none) | ✓ | None |
| rates | JSON array | JSON array | false | false | ['Tentative Price'] | ['Tentative Price', 'Billing Price'] | ❌ | **CRITICAL: Default value mismatch** |
| createdAt | DATE w/ CURRENT_TIMESTAMP | (auto) | false | (none) | CURRENT_TIMESTAMP | (auto) | ⚠️ | Default syntax |
| updatedAt | DATE w/ CURRENT_TIMESTAMP | (auto) | false | (none) | CURRENT_TIMESTAMP | (auto) | ⚠️ | Default syntax |

**Status**: 🔴 **CRITICAL**  
**Issues**:
- **Line 25-28 (Migration) vs Line 26-30 (Model)**: Default value array has 1 vs 2 items
- Migration: `['Tentative Price']`
- Model: `['Tentative Price', 'Billing Price']`
- This causes new hen types created via ORM to have different defaults than those created directly in migration

**Fix Required**:
```javascript
// Migration 003 Line 25-28: CHANGE FROM
rates: {
    type: Sequelize.JSON,
    allowNull: false,
    defaultValue: ['Tentative Price']  // <-- WRONG
},
// TO:
rates: {
    type: Sequelize.JSON,
    allowNull: false,
    defaultValue: ['Tentative Price', 'Billing Price']  // <-- CORRECT
},
```

---

### 4. POULTRY_FARMS TABLE
**Migration**: `004-create-poultry-farms.js`  
**Model**: `models/PoultryFarm.js`

| Field | Migration Type | Model Type | Migration allowNull | Model allowNull | Migration default | Model default | MATCH? | Issue |
|-------|---|---|---|---|---|---|---|---|
| id | INTEGER pk, auto | INTEGER pk, auto | false | (not explicit) | (auto) | (auto) | ✓ | None |
| code | STRING(50), unique | STRING, unique | false | false | (none) | (none) | ✓ | Model omits size limit |
| name | STRING(100) | STRING | false | false | (none) | (none) | ✓ | Model omits size limit |
| location | STRING(255) | STRING | TRUE | TRUE | (none) | (none) | ✓ | Model omits size limit |
| owner | STRING(100) | STRING | TRUE | TRUE | (none) | (none) | ✓ | Model omits size limit |
| pointOfContactName | STRING(100) | STRING | TRUE | TRUE | (none) | (none) | ✓ | Model omits size limit |
| pointOfContactPhone | STRING(20) | STRING | TRUE | TRUE | (none) | (none) | ✓ | Model omits size limit |
| phone | STRING(20) | STRING | TRUE | TRUE | (none) | (none) | ✓ | Model omits size limit |
| status | ENUM(2 values) | ENUM(2 values) | false | false | 'Active' | 'Active' | ✓ | None |
| createdAt | DATE w/ CURRENT_TIMESTAMP | (auto) | false | (none) | CURRENT_TIMESTAMP | (auto) | ⚠️ | Default syntax |
| updatedAt | DATE w/ CURRENT_TIMESTAMP | (auto) | false | (none) | CURRENT_TIMESTAMP | (auto) | ⚠️ | Default syntax |

**Status**: ✓ **MATCHES** (minor size limit omissions in model)

---

### 5. SHOPS TABLE
**Migration**: `005-create-shops.js` + `012-add-shop-credit-fields.js`  
**Model**: `models/Shop.js`

| Field | Migration Type | Model Type | Migration allowNull | Model allowNull | Migration default | Model default | MATCH? | Issue |
|-------|---|---|---|---|---|---|---|---|
| id | INTEGER pk, auto | INTEGER pk, auto | false | (not explicit) | (auto) | (auto) | ✓ | None |
| code | STRING(50), unique | STRING, unique | false | false | (none) | (none) | ✓ | Model omits size limit |
| name | STRING(100) | STRING | false | false | (none) | (none) | ✓ | Model omits size limit |
| owner | STRING(100) | STRING | TRUE | TRUE | (none) | (none) | ✓ | Model omits size limit |
| status | ENUM(2 values) | ENUM(2 values) | false | false | 'Active' | 'Active' | ✓ | None |
| discountPrice | DECIMAL(10,2) | DECIMAL(10,2) | TRUE | TRUE | 0 | 0 | ✓ | None |
| zone | STRING | STRING | TRUE | TRUE | (none) | (none) | ✓ | None |
| city | STRING | STRING | TRUE | TRUE | (none) | (none) | ✓ | None |
| district | STRING | STRING | TRUE | TRUE | (none) | (none) | ✓ | None |
| state | STRING | STRING | TRUE | TRUE | (none) | (none) | ✓ | None |
| pin_code | STRING | STRING | TRUE | TRUE | (none) | (none) | ✓ | None |
| country | STRING | STRING | TRUE | TRUE | 'India' | 'India' | ✓ | None |
| additionalPrice | DECIMAL(10,2) | DECIMAL(10,2) | TRUE | TRUE | 0 | 0 | ✓ | None |
| choosePrice | STRING | ENUM('CTBTA', 'CPWA') | TRUE | TRUE | (none) | (none) | ❌ | **CRITICAL: Type mismatch** |
| phone | STRING(20) | STRING(20) | TRUE (via mig 012) | TRUE | (none via mig 012) | (none) | ✓ | Added in migration 012 |
| openingBalance | DECIMAL(12,2) | DECIMAL(12,2) | false (via mig 012) | false | 0 (via mig 012) | 0 | ✓ | Added in migration 012 |
| creditLimit | DECIMAL(12,2) | DECIMAL(12,2) | TRUE (via mig 012) | TRUE | (none via mig 012) | (none) | ✓ | Added in migration 012 |
| createdAt | DATE w/ CURRENT_TIMESTAMP | (auto) | false | (none) | CURRENT_TIMESTAMP | (auto) | ⚠️ | Default syntax |
| updatedAt | DATE w/ CURRENT_TIMESTAMP | (auto) | false | (none) | CURRENT_TIMESTAMP | (auto) | ⚠️ | Default syntax |
| deletedAt | DATE | (auto by paranoid) | TRUE | (none) | (none) | (none) | ✓ | Soft delete |

**Status**: 🔴 **CRITICAL**  
**Issues**:
- **Line 68-72 (Migration) vs Line 84-86 (Model)**: `choosePrice` is STRING in migration but ENUM in model
  - Migration allows any string value
  - Model restricts to only 'CTBTA' or 'CPWA'
  - Database doesn't enforce ENUM constraint, but ORM does
  - Creates inconsistency: existing rows could have invalid values

**Fix Required**:
```sql
-- Option 1: Update migration 005 to use ENUM
ALTER TABLE shops ALTER COLUMN choosePrice TYPE ENUM('CTBTA', 'CPWA');

-- Option 2: Update model to accept any STRING (if backward compatibility needed)
choosePrice: {
    type: DataTypes.STRING,  // Allow any value
    allowNull: true,
    comment: 'Selected price type from Rates model (CTBTA, CPWA, or custom rate name)'
},
```

---

### 6. SHOP_ORDERS TABLE
**Migration**: `007-create-shop-orders.js`  
**Model**: `models/ShopOrder.js`

| Field | Migration Type | Model Type | Migration allowNull | Model allowNull | Migration default | Model default | MATCH? | Issue |
|-------|---|---|---|---|---|---|---|---|
| orderId | UUID pk | UUID pk | false | false | UUIDV4 | UUIDV4 | ✓ | None |
| orderCode | STRING(100), unique | STRING, unique | false | false | (none) | (none) | ✓ | Model omits size limit |
| poultryOrderCode | STRING | STRING | TRUE | TRUE | (none) | (none) | ✓ | None |
| shopName | STRING(100) | STRING | false | false | (none) | (none) | ✓ | Model omits size limit |
| shopCode | STRING(50) | STRING | false | false | (none) | (none) | ✓ | Model omits size limit |
| status | STRING(50) | STRING | false | false | 'Approve' | 'Approve' | ✓ | None |
| orderDate | DATE | DATE | false | false | CURRENT_TIMESTAMP | DataTypes.NOW | ⚠️ | Default syntax differs |
| assignedVehicleId | INTEGER FK | INTEGER FK | TRUE | TRUE | (none) | (none) | ✓ | No constraint check in model |
| driverId | INTEGER FK | INTEGER FK | TRUE | TRUE | (none) | (none) | ✓ | No constraint check in model |
| deliveredAt | DATE | DATE | TRUE | TRUE | (none) | (none) | ✓ | None |
| shopId | INTEGER FK | INTEGER FK | TRUE | TRUE | (none) | (none) | ✓ | No constraint check in model |
| amount | DECIMAL(10,2) | DECIMAL(10,2) | TRUE | TRUE | 0.00 | 0.00 | ✓ | None |
| rateId | INTEGER FK | INTEGER FK | TRUE | TRUE | (none) | (none) | ✓ | No constraint check in model |
| henTypeId | INTEGER FK | INTEGER FK | TRUE | TRUE | (none) | (none) | ✓ | No constraint check in model |
| birdCount | INTEGER | INTEGER | TRUE | TRUE | (none) | (none) | ✓ | None |
| orderDetails | JSON | JSON | TRUE | TRUE | '[]' (string) | [] (array) | ❌ | **MODERATE: Default type mismatch** |
| createdAt | DATE w/ CURRENT_TIMESTAMP | (auto) | false | (none) | CURRENT_TIMESTAMP | (auto) | ⚠️ | Default syntax |
| updatedAt | DATE w/ CURRENT_TIMESTAMP | (auto) | false | (none) | CURRENT_TIMESTAMP | (auto) | ⚠️ | Default syntax |
| deletedAt | DATE | (auto by paranoid) | TRUE | (none) | (none) | (none) | ✓ | Soft delete |

**Status**: 🟡 **MODERATE**  
**Issues**:
- **Line 103-107 (Migration) vs Line 63-67 (Model)**: `orderDetails` has string default vs array default
  - Migration: `defaultValue: '[]'` (JSON string)
  - Model: `defaultValue: []` (JavaScript array)
  - Sequelize will convert but type inconsistency in source
- Foreign keys not explicitly defined in model (Sequelize allows this but reduces clarity)

---

### 7. DELIVERIES TABLE
**Migration**: `008-create-deliveries.js`  
**Model**: `models/Delivery.js`

| Field | Migration Type | Model Type | Migration allowNull | Model allowNull | Migration default | Model default | MATCH? | Issue |
|-------|---|---|---|---|---|---|---|---|
| id | UUID pk | UUID pk | false | false | UUIDV4 | UUIDV4 | ✓ | None |
| orderId | UUID FK | UUID FK | TRUE | TRUE | (none) | (none) | ✓ | No constraint check in model |
| henDeliveries | JSON | JSON | TRUE | TRUE | '[]' (string) | [] (array) | ❌ | **MODERATE: Default type mismatch** |
| deliveryDate | DATE | DATE | TRUE | TRUE | CURRENT_TIMESTAMP | DataTypes.NOW | ⚠️ | Default syntax differs |
| status | STRING(50) | STRING | false | false | 'Completed' | 'Completed' | ✓ | None |
| createdAt | DATE w/ CURRENT_TIMESTAMP | (auto) | false | (none) | CURRENT_TIMESTAMP | (auto) | ⚠️ | Default syntax |
| updatedAt | DATE w/ CURRENT_TIMESTAMP | (auto) | false | (none) | CURRENT_TIMESTAMP | (auto) | ⚠️ | Default syntax |
| deletedAt | Missing (not paranoid) | Missing (not paranoid) | N/A | N/A | N/A | N/A | ✓ | **ISSUE: Missing soft delete** |

**Status**: 🟡 **MODERATE**  
**Issues**:
- **Line 22-26 (Migration) vs Line 15-19 (Model)**: `henDeliveries` has string default vs array default
  - Migration: `defaultValue: '[]'` (JSON string)
  - Model: `defaultValue: []` (JavaScript array)
- **Missing soft-delete**: Migration doesn't include `deletedAt` column, but many other tables (Shop, ShopOrder) are paranoid
  - Should model have `paranoid: true`? Check CLAUDE.md... no mention of soft deletes for deliveries
  - Minor inconsistency with architectural pattern

---

### 8. POULTRY_ORDERS TABLE
**Migration**: `009-create-poultry-orders.js`  
**Model**: `models/PoultryOrder.js`

| Field | Migration Type | Model Type | Migration allowNull | Model allowNull | Migration default | Model default | MATCH? | Issue |
|-------|---|---|---|---|---|---|---|---|
| id | INTEGER pk, auto | INTEGER pk, auto | false | (not explicit) | (auto) | (auto) | ✓ | None |
| poultryOrderCode | STRING(100), unique | STRING, unique | false | false | (none) | (none) | ✓ | Model omits size limit |
| date | DATE | DATE | false | false | CURRENT_TIMESTAMP | DataTypes.NOW | ⚠️ | Default syntax differs |
| poultryFarmId | INTEGER FK | INTEGER FK | false | false | (none) | (none) | ✓ | No constraint check in model |
| poultryFarmName | STRING(100) | STRING | false | false | (none) | (none) | ✓ | Model omits size limit |
| vehicleId | INTEGER FK | INTEGER FK | TRUE | TRUE | (none) | (none) | ✓ | No constraint check in model |
| registrationNumber | STRING(50) | STRING | TRUE | TRUE | (none) | (none) | ✓ | Model omits size limit |
| driverId | INTEGER FK | INTEGER FK | TRUE | TRUE | (none) | (none) | ✓ | No constraint check in model |
| driverName | STRING(100) | STRING | TRUE | TRUE | (none) | (none) | ✓ | Model omits size limit |
| henTypeId | INTEGER FK | INTEGER FK | TRUE | TRUE | (none) | (none) | ✓ | No constraint check in model |
| henTypeName | STRING(100) | STRING | TRUE | TRUE | (none) | (none) | ✓ | Model omits size limit |
| birds | INTEGER | INTEGER | false | false | (none) | (none) | ✓ | Model adds min: 1 validation |
| totalWeight | DECIMAL(10,2) | DECIMAL(10,2) | false | false | (none) | (none) | ✓ | Model adds min: 0.01 validation |
| deliveredWeight | DECIMAL(10,2) | DECIMAL(10,2) | TRUE | TRUE | (none) | (none) | ✓ | Model adds min: 0 validation |
| tentativePrice | DECIMAL(10,2) | DECIMAL(10,2) | false | false | (none) | (none) | ✓ | Model adds min: 0 validation |
| billingPrice | DECIMAL(10,2) | DECIMAL(10,2) | TRUE | TRUE | (none) | (none) | ✓ | Model adds min: 0 validation |
| status | STRING(50) | STRING | false | false | 'Loaded' | 'Loaded' | ✓ | None |
| createdAt | DATE w/ CURRENT_TIMESTAMP | (auto) | false | (none) | CURRENT_TIMESTAMP | (auto) | ⚠️ | Default syntax |
| updatedAt | DATE w/ CURRENT_TIMESTAMP | (auto) | false | (none) | CURRENT_TIMESTAMP | (auto) | ⚠️ | Default syntax |

**Status**: ✓ **MATCHES** (model adds business logic validators, no type mismatches)

**Note**: Model includes VIRTUAL fields (averageBirdWeight, tentativeAmount, sinkagePercent, sinkageAmount, billingAmount) which are read-only computed fields — not in migration.

---

### 9. COLLECTIONS TABLE
**Migration**: `010-create-collections.js`  
**Model**: `models/Collection.js`

| Field | Migration Type | Model Type | Migration allowNull | Model allowNull | Migration default | Model default | MATCH? | Issue |
|-------|---|---|---|---|---|---|---|---|
| id | UUID pk | UUID pk | false | false | UUIDV4 | UUIDV4 | ✓ | None |
| shopId | INTEGER FK | INTEGER FK | false | false | (none) | (none) | ✓ | No constraint check in model |
| orderId | UUID FK | UUID FK | TRUE | TRUE | (none) | (none) | ✓ | No constraint check in model |
| collectedById | INTEGER FK | INTEGER FK | TRUE | TRUE | (none) | (none) | ✓ | No constraint check in model |
| driverId | INTEGER FK | INTEGER FK | TRUE | TRUE | (none) | (none) | ✓ | No constraint check in model |
| vehicleId | INTEGER FK | INTEGER FK | TRUE | TRUE | (none) | (none) | ✓ | No constraint check in model |
| amountCollected | DECIMAL(10,2) | DECIMAL(10,2) | false | false | 0.00 | 0.00 | ✓ | Model adds min: 0 validation |
| paymentMode | ENUM(7 values) | ENUM(7 values) | false | false | 'Cash' | 'Cash' | ✓ | None |
| source | ENUM(2 values) | ENUM(2 values) | false | false | 'Shop' | 'Shop' | ✓ | None |
| status | ENUM(4 values) | ENUM(4 values) | false | false | 'Collected' | 'Collected' | ✓ | None |
| collectedAt | DATE | DATE | false | false | CURRENT_TIMESTAMP | DataTypes.NOW | ⚠️ | Default syntax differs |
| notes | TEXT | TEXT | TRUE | TRUE | (none) | (none) | ✓ | None |
| billNumber | STRING(100) | STRING(100) | TRUE | TRUE | (none) | (none) | ✓ | None |
| createdAt | DATE w/ CURRENT_TIMESTAMP | (auto) | false | (none) | CURRENT_TIMESTAMP | (auto) | ⚠️ | Default syntax |
| updatedAt | DATE w/ CURRENT_TIMESTAMP | (auto) | false | (none) | CURRENT_TIMESTAMP | (auto) | ⚠️ | Default syntax |
| deletedAt | Missing (not paranoid) | Missing (not paranoid) | N/A | N/A | N/A | N/A | ✓ | **No soft delete** |

**Status**: ✓ **MATCHES** (but missing soft delete for consistency)

**Note**: Migration doesn't include `deletedAt`, so Collection is not soft-deleted. This is probably intentional (payment records should be immutable) but creates inconsistency with Shop/ShopOrder/PoultryOrder pattern.

---

### 10. DELIVERY_EXPENSES TABLE
**Migration**: `011-create-delivery-expenses.js`  
**Model**: `models/DeliveryExpense.js`

| Field | Migration Type | Model Type | Migration allowNull | Model allowNull | Migration default | Model default | MATCH? | Issue |
|-------|---|---|---|---|---|---|---|---|
| id | UUID pk (gen_random_uuid) | UUID pk (UUIDV4) | false | false | gen_random_uuid() | UUIDV4 | ⚠️ | **MODERATE: UUID generation differs** |
| poultryOrderId | INTEGER FK, unique | INTEGER FK | false | false | (none) | (none) | ⚠️ | Unique constraint in mig, not enforced in model |
| poultryOrderCode | STRING(100) | STRING | false | false | (none) | (none) | ✓ | None |
| driverName | STRING(100) | STRING | TRUE | TRUE | (none) | (none) | ✓ | Model omits size limit |
| driverId | INTEGER FK | INTEGER FK | TRUE | TRUE | (none) | (none) | ✓ | No constraint check in model |
| vehicleId | INTEGER FK | INTEGER FK | TRUE | TRUE | (none) | (none) | ✓ | No constraint check in model |
| registrationNumber | STRING(50) | STRING | TRUE | TRUE | (none) | (none) | ✓ | Model omits size limit |
| expenseDate | DATEONLY | DATEONLY | false | false | CURRENT_DATE | DataTypes.NOW | ⚠️ | Default syntax differs |
| tiffin | DECIMAL(10,2) | DECIMAL(10,2) | false | false | 0.00 | 0.00 | ✓ | Model adds min: 0 validation |
| lunch | DECIMAL(10,2) | DECIMAL(10,2) | false | false | 0.00 | 0.00 | ✓ | Model adds min: 0 validation |
| dinner | DECIMAL(10,2) | DECIMAL(10,2) | false | false | 0.00 | 0.00 | ✓ | Model adds min: 0 validation |
| tea | DECIMAL(10,2) | DECIMAL(10,2) | false | false | 0.00 | 0.00 | ✓ | Model adds min: 0 validation |
| fine | DECIMAL(10,2) | DECIMAL(10,2) | false | false | 0.00 | 0.00 | ✓ | Model adds min: 0 validation |
| extraCharges | DECIMAL(10,2) | DECIMAL(10,2) | false | false | 0.00 | 0.00 | ✓ | Model adds min: 0 validation |
| startKm | DECIMAL(10,2) | DECIMAL(10,2) | false | false | (none) | (none) | ✓ | Model adds min: 0 validation |
| endKm | DECIMAL(10,2) | DECIMAL(10,2) | false | false | (none) | (none) | ✓ | Model adds min: 0 validation |
| notes | TEXT | TEXT | TRUE | TRUE | (none) | (none) | ✓ | None |
| createdAt | DATE w/ CURRENT_TIMESTAMP | (auto) | false | (none) | CURRENT_TIMESTAMP | (auto) | ⚠️ | Default syntax |
| updatedAt | DATE w/ CURRENT_TIMESTAMP | (auto) | false | (none) | CURRENT_TIMESTAMP | (auto) | ⚠️ | Default syntax |
| deletedAt | Missing | Missing | N/A | N/A | N/A | N/A | ✓ | No soft delete (intentional) |

**Status**: 🟡 **MODERATE**  
**Issues**:
- **Line 8 (Migration) vs Line 7 (Model)**: UUID generation method differs
  - Migration: `Sequelize.literal('gen_random_uuid()')` (PostgreSQL-specific)
  - Model: `DataTypes.UUIDV4` (Sequelize abstraction)
  - Both work but use different APIs
- **Line 114-117 (Migration)**: Unique constraint on `poultryOrderId` but model doesn't enforce it
  - Prevents duplicate expenses per order (good design)
  - But model doesn't validate, only database does

---

### 11. DRIVER_SETTLEMENTS TABLE
**Migration**: `013-create-driver-settlements.js`  
**Model**: `models/DriverSettlement.js`

| Field | Migration Type | Model Type | Migration allowNull | Model allowNull | Migration default | Model default | MATCH? | Issue |
|-------|---|---|---|---|---|---|---|---|
| id | UUID pk (gen_random_uuid) | UUID pk (UUIDV4) | false | false | gen_random_uuid() | UUIDV4 | ⚠️ | **MINOR: UUID generation differs** |
| driverId | INTEGER FK | INTEGER FK | false | false | (none) | (none) | ✓ | No constraint check in model |
| settlementDate | DATEONLY | DATEONLY | false | false | CURRENT_DATE | DataTypes.NOW | ⚠️ | Default syntax differs |
| amountSettled | DECIMAL(12,2) | DECIMAL(12,2) | false | false | (none) | (none) | ✓ | Model adds min: 0.01 validation |
| notes | TEXT | TEXT | TRUE | TRUE | (none) | (none) | ✓ | None |
| createdAt | DATE w/ CURRENT_TIMESTAMP | (auto) | false | (none) | CURRENT_TIMESTAMP | (auto) | ⚠️ | Default syntax |
| updatedAt | DATE w/ CURRENT_TIMESTAMP | (auto) | false | (none) | CURRENT_TIMESTAMP | (auto) | ⚠️ | Default syntax |

**Status**: ✓ **MATCHES** (minor UUID generation method differs)

---

### 12. RATES TABLE
**Migration**: `006-create-rates.js`  
**Model**: `models/Rate.js`

| Field | Migration Type | Model Type | Migration allowNull | Model allowNull | Migration default | Model default | MATCH? | Issue |
|-------|---|---|---|---|---|---|---|---|
| id | INTEGER pk, auto | INTEGER pk, auto | false | (not explicit) | (auto) | (auto) | ✓ | None |
| date | DATE | DATE | false | false | (none) | (none) | ✓ | No unique constraint in model |
| createdAt | DATE w/ CURRENT_TIMESTAMP | (auto) | false | (none) | CURRENT_TIMESTAMP | (auto) | ⚠️ | Default syntax |
| updatedAt | DATE w/ CURRENT_TIMESTAMP | (auto) | false | (none) | CURRENT_TIMESTAMP | (auto) | ⚠️ | Default syntax |
| deletedAt | DATE | (auto by paranoid) | TRUE | (none) | (none) | (none) | ✓ | Soft delete |

**Status**: ✓ **MATCHES**

**Note**: Unique constraint on `date` is enforced at application level (rateController.js) using Sequelize.fn('DATE', ...). Not enforced by migration constraint definition.

---

### 13. RATE_DETAILS TABLE
**Migration**: `006-create-rates.js` (part 2)  
**Model**: `models/RateDetail.js`

| Field | Migration Type | Model Type | Migration allowNull | Model allowNull | Migration default | Model default | MATCH? | Issue |
|-------|---|---|---|---|---|---|---|---|
| id | INTEGER pk, auto | INTEGER pk, auto | false | (not explicit) | (auto) | (auto) | ✓ | None |
| rateId | INTEGER FK | INTEGER FK | false | false | (none) | (none) | ✓ | Cascade on delete in mig |
| henTypeId | INTEGER FK | INTEGER FK | false | false | (none) | (none) | ✓ | Restrict on delete in mig |
| values | JSONB | JSONB | false | false | {} | {} | ✓ | None |
| createdAt | DATE w/ CURRENT_TIMESTAMP | (auto) | false | (none) | CURRENT_TIMESTAMP | (auto) | ⚠️ | Default syntax |
| updatedAt | DATE w/ CURRENT_TIMESTAMP | (auto) | false | (none) | CURRENT_TIMESTAMP | (auto) | ⚠️ | Default syntax |

**Status**: ✓ **MATCHES**

**Note**: Composite unique constraint on (rateId, henTypeId) in migration (line 85-89), but not enforced in model.

---

### 14. RATE_NAMES TABLE
**Migration**: `20260715000000-create-rate-names.js`  
**Model**: `models/RateName.js`

| Field | Migration Type | Model Type | Migration allowNull | Model allowNull | Migration default | Model default | MATCH? | Issue |
|-------|---|---|---|---|---|---|---|---|
| id | INTEGER pk, auto | INTEGER pk, auto | false | (not explicit) | (auto) | (auto) | ✓ | None |
| name | STRING, unique | STRING, unique | false | false | (none) | (none) | ✓ | No size limit |
| aliases | (added via mig 20260715050000) | JSONB, default [] | N/A | false | (via migration) | [] | ✓ | Added in separate migration |
| createdAt | DATE | (auto) | false | (none) | (set by backfill) | (auto) | ⚠️ | Default syntax |
| updatedAt | DATE | (auto) | false | (none) | (set by backfill) | (auto) | ⚠️ | Default syntax |

**Status**: ✓ **MATCHES** (aliases added in migration 20260715050000)

---

### 15. RATE_NAMES ALIASES COLUMN
**Migration**: `20260715050000-add-aliases-to-rate-names.js`  
**Model**: `models/RateName.js`

| Field | Migration Type | Model Type | Migration allowNull | Model allowNull | Migration default | Model default | MATCH? | Issue |
|-------|---|---|---|---|---|---|---|---|
| aliases | JSONB, not null | JSONB, not null | false | false | [] | [] | ✓ | None |

**Status**: ✓ **MATCHES**

---

## Summary Table: All Migrations at a Glance

| # | Migration | Model | Status | Critical Issues | Moderate Issues | Minor Issues |
|---|---|---|---|---|---|---|
| 1 | 001-create-users.js | User.js | 🔴 CRITICAL | phone allowNull mismatch | role ENUM vs STRING | String length limits |
| 2 | 002-create-vehicles.js | Vehicle.js | ⚠️ MODERATE | - | vehicleType ENUM vs STRING | String length limits |
| 3 | 003-create-hen-types.js | HenType.js | 🔴 CRITICAL | rates default array (1 vs 2 items) | - | String length limits |
| 4 | 004-create-poultry-farms.js | PoultryFarm.js | ✓ PASS | - | - | String length limits |
| 5 | 005-create-shops.js | Shop.js | 🔴 CRITICAL | choosePrice STRING vs ENUM | - | String length limits |
| 6 | 006-create-rates.js | Rate.js | ✓ PASS | - | Unique constraint not in model | - |
| 6b | 006-create-rates.js | RateDetail.js | ✓ PASS | - | Composite unique not in model | - |
| 7 | 007-create-shop-orders.js | ShopOrder.js | 🟡 MODERATE | - | orderDetails default type (string vs array) | Foreign keys not in model |
| 8 | 008-create-deliveries.js | Delivery.js | 🟡 MODERATE | - | henDeliveries default type (string vs array), missing soft delete | - |
| 9 | 009-create-poultry-orders.js | PoultryOrder.js | ✓ PASS | - | - | Default timestamp syntax |
| 10 | 010-create-collections.js | Collection.js | ✓ PASS | - | Missing soft delete (architectural choice) | - |
| 11 | 011-create-delivery-expenses.js | DeliveryExpense.js | 🟡 MODERATE | - | UUID generation method, poultryOrderId unique not enforced | - |
| 12 | 013-create-driver-settlements.js | DriverSettlement.js | ✓ PASS | - | - | UUID generation method |
| 13 | 20260715000000-create-rate-names.js | RateName.js | ✓ PASS | - | - | - |
| 14 | 20260715050000-add-aliases-to-rate-names.js | RateName.js | ✓ PASS | - | - | - |
| 15 | 012-add-shop-credit-fields.js | Shop.js | ✓ PASS (via 012) | - | - | - |

---

## Critical Issues — Required Fixes

### ISSUE #1: User.phone allowNull Constraint (CRITICAL)
**Severity**: CRITICAL  
**Impact**: Model validation will reject NULL phone values that the database allows  
**Files Affected**:
- Migration: `001-create-users.js` (line 26-27)
- Model: `models/User.js` (line 38-41)

**Current State**:
```javascript
// Migration (allows NULL)
phone: {
    type: Sequelize.STRING(20),
    allowNull: true  // ✓ Can be NULL
},

// Model (forbids NULL)
phone: {
    type: DataTypes.STRING,
    allowNull: false,  // ❌ Cannot be NULL
},
```

**Fix**:
```javascript
// models/User.js - UPDATE
phone: {
    type: DataTypes.STRING,
    allowNull: true,  // MATCH MIGRATION
},
```

**Priority**: CRITICAL — Fix immediately before next production deployment

---

### ISSUE #2: HenType.rates Default Value Array (CRITICAL)
**Severity**: CRITICAL  
**Impact**: New hen types created via ORM have different defaults than seeded data  
**Files Affected**:
- Migration: `003-create-hen-types.js` (line 25-28)
- Model: `models/HenType.js` (line 26-30)

**Current State**:
```javascript
// Migration (1 item)
rates: {
    type: Sequelize.JSON,
    allowNull: false,
    defaultValue: ['Tentative Price']  // ❌ Missing 'Billing Price'
},

// Model (2 items)
rates: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: ['Tentative Price', 'Billing Price'],  // ✓ Correct default
},
```

**Fix Option 1** (Recommended — update migration):
```javascript
// 003-create-hen-types.js - UPDATE line 25-28
rates: {
    type: Sequelize.JSON,
    allowNull: false,
    defaultValue: ['Tentative Price', 'Billing Price']  // MATCH MODEL
},
```

**Fix Option 2** (Update model to match old migration):
```javascript
// models/HenType.js - UPDATE line 26-30
rates: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: ['Tentative Price'],  // Match migration
},
```

**Recommended**: Option 1 (migration is source of truth for database schema)

**Priority**: CRITICAL — Causes inconsistent data between API-created and seeded hen types

---

### ISSUE #3: Shop.choosePrice Type Mismatch (CRITICAL)
**Severity**: CRITICAL  
**Impact**: Model restricts ENUM values but database allows any string; existing rows may have invalid values  
**Files Affected**:
- Migration: `005-create-shops.js` (line 68-72)
- Model: `models/Shop.js` (line 84-86)

**Current State**:
```javascript
// Migration (any string)
choosePrice: {
    type: Sequelize.STRING,  // ❌ Allows any string value
    allowNull: true,
    comment: 'Selected price type from Rates model (VENCOB, CTBTA, CPWA, Billing Price, or custom rate name)'
},

// Model (restricted ENUM)
choosePrice: {
    type: DataTypes.ENUM("CTBTA", "CPWA"),  // ✓ Only these 2 values allowed
    allowNull: true,
},
```

**Problem**: 
- Database allows any value: 'VENCOB', 'Billing Price', 'Custom Rate', etc.
- Model rejects all but 'CTBTA' and 'CPWA'
- Existing data may contain invalid values per model constraints

**Fix Option 1** (Update migration to use ENUM — requires data cleanup):
```javascript
// 005-create-shops.js - UPDATE line 68-72
choosePrice: {
    type: Sequelize.ENUM('CTBTA', 'CPWA'),
    allowNull: true,
    comment: 'Selected price type from Rates model'
},
```

**Fix Option 2** (Update model to allow any string — backward compatible):
```javascript
// models/Shop.js - UPDATE line 84-86
choosePrice: {
    type: DataTypes.STRING,  // Allow any string value
    allowNull: true,
    comment: 'Selected price type from Rates model (CTBTA, CPWA, Billing Price, or custom rate name)'
},
```

**Recommended**: Option 2 (preserves backward compatibility with existing data)

**Priority**: CRITICAL — Causes validation errors when reading old shop records

---

### ISSUE #4: JSON Default Value Types (CRITICAL)
**Severity**: CRITICAL  
**Impact**: String defaults (`'[]'`) may not parse correctly in all contexts  
**Files Affected**:
- ShopOrder.orderDetails: Migration line 103-107 vs Model line 63-67
- Delivery.henDeliveries: Migration line 22-26 vs Model line 15-19

**Current State**:
```javascript
// Migration (string default)
orderDetails: {
    type: Sequelize.JSON,
    allowNull: true,
    defaultValue: '[]'  // ❌ String, not array
},

// Model (array default)
orderDetails: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: [],  // ✓ Array
},
```

**Fix** (Update migrations to use actual arrays):
```javascript
// 007-create-shop-orders.js & 008-create-deliveries.js
// CHANGE FROM:
defaultValue: '[]'

// TO:
defaultValue: []
```

**Priority**: CRITICAL — String defaults may not serialize correctly

---

## Moderate Issues — Should Fix

### ISSUE #5: ENUM vs STRING Type Inconsistency
**Severity**: MODERATE  
**Impact**: Model validators don't match database constraints  
**Affected Fields**:
1. User.role: ENUM(6 values) in migration, STRING with validate in model
2. Vehicle.vehicleType: ENUM(3 values) in migration, STRING with validate in model

**Details**: Both migrations use ENUM, but models use STRING with Joi-style validation. This means:
- Database enforces ENUM constraint
- Model bypasses ENUM, uses application-level validation
- Inconsistent enforcement strategy

**Recommendation**: Either:
1. Use ENUM in model too: `type: DataTypes.ENUM('admin', 'owner', ...)`
2. Or remove ENUM from migration and rely on application validation

---

### ISSUE #6: DeliveryExpense UUID Generation Method
**Severity**: MODERATE  
**Impact**: Different UUID generation approaches (PostgreSQL vs Sequelize)  
**Files Affected**:
- Migration: `011-create-delivery-expenses.js` (line 8)
- Model: `models/DeliveryExpense.js` (line 7)

**Current State**:
```javascript
// Migration (PostgreSQL-specific)
id: {
    type: Sequelize.UUID,
    defaultValue: Sequelize.literal('gen_random_uuid()'),  // Direct SQL
    primaryKey: true,
    allowNull: false,
},

// Model (Sequelize abstraction)
id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,  // Sequelize.js
    primaryKey: true,
},
```

**Impact**: Both work, but they use different generation methods
- Migration: PostgreSQL `gen_random_uuid()` function (server-side)
- Model: Sequelize UUIDV4 (client-side JS)

**Recommendation**: Standardize to one approach. Sequelize.literal() is clearer and matches other migrations.

---

### ISSUE #7: DeliveryExpense poultryOrderId Unique Constraint
**Severity**: MODERATE  
**Impact**: Business rule (one expense per order) only enforced at DB, not in model  
**Files Affected**:
- Migration: `011-create-delivery-expenses.js` (line 114-117)
- Model: `models/DeliveryExpense.js` (entire file)

**Details**:
```javascript
// Migration enforces unique constraint
await queryInterface.addIndex('delivery_expenses', ['poultryOrderId'], {
    unique: true,
    name: 'delivery_expenses_poultryOrderId_unique',
});

// Model does NOT enforce it
// No unique: true on poultryOrderId field
```

**Impact**: 
- Only database prevents duplicates
- Model doesn't validate, allowing invalid code
- ORM operations won't catch this error until DB operation

**Recommendation**: Add to model:
```javascript
poultryOrderId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    unique: true,  // ADD THIS
    references: { model: 'poultry_orders', key: 'id' },
},
```

---

### ISSUE #8: Soft Delete Inconsistency
**Severity**: MODERATE (Architectural)  
**Impact**: Inconsistent data retention patterns  
**Files Affected**:
- Delivery.js: No paranoid flag (line 30-33)
- Collection.js: No paranoid flag (line 89-91)
- User, Vehicle, Shop, ShopOrder, PoultryOrder, Rate: Have paranoid: true

**Details**: Some entities are soft-deleted (keep deletedAt records), others are hard-deleted:
- Hard-delete: Delivery, Collection, DeliveryExpense, DriverSettlement, PoultryOrder
- Soft-delete: User, Vehicle, Shop, ShopOrder, Rate, RateDetail

**Recommendation**: Either:
1. Make all tables paranoid for consistency
2. Or document which entities should be hard vs soft deleted

**Note**: This is more of an architectural choice than a bug. Payment records (Collection) probably should be immutable, so hard delete makes sense.

---

## Minor Issues — Nice to Have

### ISSUE #9: String Length Limits Omitted in Models
**Severity**: MINOR  
**Impact**: Documentation and type clarity  
**Affected Fields**:
- User: firstName, lastName, email (migration specifies lengths)
- Vehicle: registrationNumber (STRING(50) in migration → STRING in model)
- HenType: code, name (STRING(50/100) → STRING)
- PoultryFarm: code, name, location, etc.
- Shop: code, name (STRING(50/100) → STRING)
- etc.

**Example**:
```javascript
// Migration specifies max length
code: {
    type: Sequelize.STRING(50),
    allowNull: false,
    unique: true
},

// Model omits length
code: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
},
```

**Impact**: Minor — Sequelize will create VARCHAR(255) by default instead of VARCHAR(50), wasting DB space.

**Recommendation**: Add length specifications to model:
```javascript
code: {
    type: DataTypes.STRING(50),  // Add length
    allowNull: false,
    unique: true,
},
```

---

### ISSUE #10: Timestamp Default Syntax Inconsistency
**Severity**: MINOR  
**Impact**: Redundancy (timestamps are auto-managed)  
**Pattern**:
```javascript
// Migration explicitly sets default
createdAt: {
    type: Sequelize.DATE,
    allowNull: false,
    defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
},

// Model relies on timestamps: true (simpler)
// No explicit default needed
```

**Recommendation**: Migrations can omit explicit defaults for createdAt/updatedAt since Sequelize manages them:
```javascript
// Cleaner migration
timestamps: true,  // In model config
paranoid: true,    // In model config for soft delete
```

But current approach is explicit and works fine.

---

### ISSUE #11: Foreign Key Constraints Not Enforced in Models
**Severity**: MINOR  
**Impact**: ORM doesn't validate referential integrity, only DB does  
**Affected Fields**: All foreign key fields

**Example**:
```javascript
// Migration enforces FK constraint
assignedVehicleId: {
    type: Sequelize.INTEGER,
    allowNull: true,
    references: {
        model: 'vehicles',
        key: 'id'
    },
    onUpdate: 'CASCADE',
    onDelete: 'SET NULL'
},

// Model doesn't reference constraint
assignedVehicleId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    // No references definition
},
```

**Impact**: Model doesn't validate that assignedVehicleId exists, only database enforces it.

**Recommendation**: Add constraint to model for clarity and validation:
```javascript
assignedVehicleId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
        model: 'vehicles',
        key: 'id'
    },
},
```

---

## Implementation Priority

### Phase 1: Critical Fixes (Required for Correctness)
**Timeline**: This sprint  
**Risk**: High (current code has bugs)  
**Files to modify**:
1. `models/User.js` — Fix phone allowNull
2. `003-create-hen-types.js` — Fix rates default array
3. `models/Shop.js` — Fix choosePrice type
4. `migrations/007-create-shop-orders.js` — Fix orderDetails default
5. `migrations/008-create-deliveries.js` — Fix henDeliveries default

**Testing**: 
```bash
npm run db:migrate  # Verify migrations apply cleanly
npm test            # Verify all tests pass
```

### Phase 2: Moderate Fixes (Improve Consistency)
**Timeline**: Next sprint  
**Risk**: Medium (mostly architectural)  
**Files to modify**:
1. `models/DeliveryExpense.js` — Add unique constraint to poultryOrderId
2. `migrations/011-create-delivery-expenses.js` — Standardize UUID generation
3. `models/User.js` & `models/Vehicle.js` — Standardize ENUM types

### Phase 3: Minor Improvements (Code Quality)
**Timeline**: Backlog  
**Risk**: Low (nice-to-have)  
**Files to modify**:
1. All model files — Add string length specifications
2. All migrations — Document FK constraints consistently
3. Consider adding soft-delete to Delivery/Collection if retention needed

---

## Verification Checklist

After applying fixes:

- [ ] **Migrate fresh database**: `npm run db:migrate`
- [ ] **Run all tests**: `npm test`
- [ ] **Test User phone = null**: Create user without phone, verify stored correctly
- [ ] **Test new HenType**: Create hen type, verify rates has 2 default values
- [ ] **Test Shop choosePrice**: Read old shop with 'Billing Price', verify no error
- [ ] **Test ShopOrder.orderDetails**: Verify stored/retrieved as array, not string
- [ ] **Test Delivery.henDeliveries**: Verify stored/retrieved as array, not string
- [ ] **Lint migration files**: Verify consistent formatting
- [ ] **Document changes**: Update CLAUDE.md with schema details

---

## Recommendations

### Short Term
1. Apply all CRITICAL fixes immediately
2. Add unique constraint to DeliveryExpense.poultryOrderId in model
3. Standardize ENUM types across User/Vehicle/Shop

### Medium Term
1. Add string length specifications to all VARCHAR fields
2. Document which entities are soft-deleted vs hard-deleted
3. Consider adding paranoid flag to Delivery if audit trail needed

### Long Term
1. Create a database schema validation test that compares migrations with models
2. Add pre-commit hook to enforce model-migration consistency
3. Document rationale for ENUM vs STRING choice for status/enum fields

---

## References

- **Migration Location**: `/Users/karthikv/KARGO Apps/WINGS UI - API/wings-api/migrations/`
- **Model Location**: `/Users/karthikv/KARGO Apps/WINGS UI - API/wings-api/models/`
- **API Documentation**: Wings API CLAUDE.md (Database — Migrations section)
- **Sequelize Docs**: https://sequelize.org/docs/v6/core-concepts/model-basics/

