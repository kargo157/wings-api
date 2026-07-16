# Migration Audit Report

**Date**: 2026-07-16  
**Status**: ⚠️ CRITICAL ISSUES FOUND  
**Reviewed**: All 13 core model migrations + 2 rate-names feature migrations

---

## Summary

**18 migrations audited**: 13 core models + 2 rate-names features + 3 interim experimental migrations  
**Schema mismatches found**: 5 critical discrepancies between migrations and Sequelize models  
**Risk level**: HIGH — Database schema may not match application expectations

---

## Critical Mismatches

### 1. User Model (Migration 001) — CRITICAL

**File**: `migrations/001-create-users.js` vs `models/User.js`

#### Issue 1a: `phone` field nullability
| Layer | Type | allowNull | Issue |
|---|---|---|---|
| **Migration** | STRING(20) | ✅ true | Allows NULL |
| **Model** | STRING | ❌ false | Rejects NULL |
| **Risk** | Insert failure if phone is NULL but migration expects it |

#### Issue 1b: `role` field type mismatch
| Layer | Type | Values | Issue |
|---|---|---|---|
| **Migration** | ENUM | ('admin', 'manager', 'driver') | Native DB enum |
| **Model** | STRING | Validates against same enum | Application-level validation only |
| **Risk** | Migration doesn't prevent invalid roles at DB level; model validation can be bypassed |

**Impact**: Existing data with NULL phone won't match model constraints. New inserts via ORM will fail if phone is NULL but migration allows it.

**Fix Required**: Align `phone` field to `allowNull: true` in the model, OR update migration to `allowNull: false` (if all users have phone data).

---

### 2. Vehicle Model (Migration 002) — CRITICAL

**File**: `migrations/002-create-vehicles.js` vs `models/Vehicle.js`

#### Issue: `vehicleType` field type
| Layer | Type | Issue |
|---|---|---|
| **Migration** | ENUM('truck', 'van', 'pickup') | Enforced at DB level |
| **Model** | STRING with validation | Enforced at ORM level only |
| **Risk** | Invalid vehicleType can be inserted via raw SQL; ORM validation bypassed |

**Impact**: The database doesn't enforce the ENUM constraint that the model expects. Raw queries can insert invalid values.

**Fix Required**: Either:
- Keep Migration ENUM (preferred) — type safety at DB
- Remove ENUM from migration if model wants flexibility

---

### 3. HenType Model (Migration 003) — MODERATE

**File**: `migrations/003-create-hen-types.js` vs `models/HenType.js`

#### Issue: `rates` field default value
| Layer | Default Value | Issue |
|---|---|---|
| **Migration** | `['Tentative Price']` | Single rate type |
| **Model** | `['Tentative Price', 'Billing Price']` | Two rate types |
| **Risk** | New hen types created via migration have outdated default; application expects both rates |

**Impact**: Newly seeded hen types won't match current rate system (which now includes Billing Price). Frontend expects both options.

**Fix Required**: Update migration default to match model:
```sql
rates: { type: Sequelize.JSON, defaultValue: ['Tentative Price', 'Billing Price'] }
```

---

### 4. PoultryOrder Model (Migration 009) — CRITICAL

**File**: `migrations/009-create-poultry-orders.js` vs `models/PoultryOrder.js`

#### Issue: `billingPrice` field nullability
| Layer | Type | allowNull | Issue |
|---|---|---|---|
| **Migration** | DECIMAL(10,2) | ❌ false | Rejects NULL |
| **Model** | DECIMAL(10,2) | ✅ true | Allows NULL |
| **Risk** | ORM can't insert/update NULL billing price; migration constraint violated |

**Impact**: Model allows NULL (correct for initial state where billing price isn't set), but migration forces a value. ORM operations that rely on NULL will fail at DB constraint level.

**Fix Required**: Update migration to allow NULL:
```javascript
billingPrice: {
    type: Sequelize.DECIMAL(10, 2),
    allowNull: true  // ← Change from false
}
```

---

### 5. Shop Model (Migration 005) — MODERATE

**File**: `migrations/005-create-shops.js` vs `models/Shop.js`

#### Issue: `choosePrice` ENUM values outdated
| Layer | Allowed Values | Issue |
|---|---|---|
| **Migration** | ENUM('CTBTA', 'CPWA') | Only 2 options |
| **Current Feature** | 'Billing Price' + dynamic rate names | 4+ options via ORM |
| **Risk** | UI allows 'Billing Price' and rate names, but DB rejects them |

**Impact**: Frontend can submit `choosePrice: 'Billing Price'` or custom rate names (from rate-names feature), but they'll fail to insert due to DB ENUM constraint.

**Fix Required**: Either:
- Remove ENUM constraint from migration (allow any string)
- Update ENUM in migration to include all possible values (but rate names are dynamic)
- Recommended: **Remove ENUM from migration** — let ORM validation handle it

---

## Interim / Experimental Migrations

The following migration files were created during exploration but may need cleanup:

- `20260710010936-add-billling-price-optional.js` (status unclear — restored after revert)
- `20260713172617-add-prices-to-hen-types.js` (status unclear — restored after revert)
- `20260713174010-remove-prices-from-hen-types.js` (status unclear — restored after revert)

**Action**: Review and either delete these or verify they should remain in the history.

---

## Validated (No Issues)

✅ **Migration 004** (Poultry Farms)  
✅ **Migration 006** (Shop Orders)  
✅ **Migration 007** (Deliveries)  
✅ **Migration 008** (Collections)  
✅ **Migration 010** (Delivery Expenses)  
✅ **Migration 011** (Driver Settlements)  
✅ **Migration 012** (Rates)  
✅ **Migration 013** (Rate Details)  
✅ **Migration 20260715000000** (Rate Names)  
✅ **Migration 20260715050000** (Rate Names - Aliases)

---

## Recommended Actions

### Immediate (Critical)

1. **Fix PoultryOrder `billingPrice`**: Update migration 009 to `allowNull: true`
   - Risk: HIGH — blocks ORM operations that set billing price as NULL

2. **Fix User `phone`**: Decide on nullability and align migration + model
   - Risk: MEDIUM — existing data may violate constraints

3. **Fix Shop `choosePrice`**: Remove or expand ENUM in migration 005
   - Risk: MEDIUM — frontend submissions will fail with constraint violation

### Short-term (Moderate)

4. **Fix HenType `rates` default**: Update migration 003
   - Risk: MEDIUM — new records won't have expected rate options

5. **Fix Vehicle `vehicleType`**: Ensure model respects DB ENUM or remove from migration
   - Risk: LOW-MEDIUM — data integrity concern

6. **Remove interim migrations**: Clean up experimental migration files
   - Risk: LOW — housekeeping

### Verification

7. **Run full test suite**: `npm test`
   - Ensures no data constraints are violated in current test data

8. **Database reset**: `npm run db:force-reset`
   - After fixes, reset local DB to ensure migrations apply cleanly

---

## File Locations

| Migration | Model | Status |
|---|---|---|
| `migrations/001-create-users.js` | `models/User.js` | ❌ Mismatch (phone, role) |
| `migrations/002-create-vehicles.js` | `models/Vehicle.js` | ❌ Mismatch (vehicleType) |
| `migrations/003-create-hen-types.js` | `models/HenType.js` | ⚠️ Mismatch (rates default) |
| `migrations/004-create-poultry-farms.js` | `models/PoultryFarm.js` | ✅ OK |
| `migrations/005-create-shops.js` | `models/Shop.js` | ❌ Mismatch (choosePrice) |
| `migrations/006-create-shop-orders.js` | `models/ShopOrder.js` | ✅ OK |
| `migrations/007-create-deliveries.js` | `models/Delivery.js` | ✅ OK |
| `migrations/008-create-collections.js` | `models/Collection.js` | ✅ OK |
| `migrations/009-create-poultry-orders.js` | `models/PoultryOrder.js` | ❌ Mismatch (billingPrice) |
| `migrations/010-create-delivery-expenses.js` | `models/DeliveryExpense.js` | ✅ OK |
| `migrations/011-create-driver-settlements.js` | `models/DriverSettlement.js` | ✅ OK |
| `migrations/012-create-rates.js` | `models/Rate.js` | ✅ OK |
| `migrations/013-create-rate-details.js` | `models/RateDetail.js` | ✅ OK |
| `migrations/20260715000000-create-rate-names.js` | `models/RateName.js` | ✅ OK |
| `migrations/20260715050000-add-aliases-to-rate-names.js` | `models/RateName.js` | ✅ OK |

---

## Next Steps

1. Review this report with the team
2. Prioritize fixes by risk level (Critical → Short-term)
3. Create targeted migration fixes for each issue
4. Test thoroughly before deploying to production
5. Consider adding schema validation tests to CI/CD pipeline
