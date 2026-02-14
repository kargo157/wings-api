# Wings API - AI Agent Instructions

This is a **Node.js + Express poultry logistics backend** with Sequelize ORM and AWS Aurora PostgreSQL. 7 core entities with full CRUD operations.

## Architecture Overview

**Layered Pattern**: Routes → Controllers → Models → Database
- Controllers use `catchAsync()` wrapper (see `utils/catchAsync.js`) to automatically route errors to middleware
- Models defined in `models/` with Sequelize associations (many-to-many relationships critical - see `models/index.js`)
- Error handling: throw `ApiError(statusCode, message)` from controllers; middleware catches and formats responses
- **Soft deletes enabled** on critical entities via Sequelize `paranoid: true`

## Entity Relationships

Core flow: **User** → **Vehicle** → **Shop** → **ShopOrder** → **Delivery**
- `ShopOrder.assignedVehicleId` references `Vehicle.id` (unique field, not PK)
- `Delivery.orderId` → `ShopOrder.id` (one-to-one)
- **PoultryFarm** / **HenType** / **PoultryOrder** are separate logistics streams
- All models require `role` enum validation; use `utils/modelHelpers.js` `setEnumCaseInsensitive()` for case-insensitive enum handling

## Critical Developer Workflows

### Local Setup
```bash
npm install
cp .env.example .env
npm run rds:download-cert  # Must run before any DB operations
npm run rds:test           # Verify connection
npm run db:migrate         # Run migrations
npm run db:seed            # Seed test data
```

### Testing
- Unit: `npm run test:unit` (controller/model tests)
- Integration: `npm run test:integration` (full API tests)
- Coverage: `npm run test:coverage`
- Tests use `tests/setup.js` that clears all tables between tests
- Wrap async test data with `tests/testUtils.js` helpers

### Database Operations
- Migrations: `npm run db:migrate`, `npm run db:migrate:undo`
- Seeding: `npm run db:seed`, `npm run db:seed:undo:all`
- Force reset (dev only): `npm run db:force-reset`
- Always test migrations locally before production

## Code Patterns

### Controllers (example: `controllers/userController.js`)
```javascript
const createUser = catchAsync(async (req, res) => {
    const user = await User.create(req.body);
    res.status(201).json({ success: true, data: user });
});
```
**Pattern**: Wrap with `catchAsync()`, throw `ApiError(404, 'message')` on validation failures, return `{ success: true, data }` format.

### Routes (see `routes/userRoutes.js`)
- Standard REST: `POST /`, `GET /`, `GET /:id`, `PUT /:id`, `DELETE /:id`
- No auth middleware yet (add if needed)

### Models
- Use `DataTypes` validation (e.g., `isEmail`, `notEmpty`)
- Enum fields: Add setter with `set: setEnumCaseInsensitive('fieldName')` for user-input flexibility
- Virtual fields: Use `fullName` pattern (computed, not stored)
- **Paranoid mode**: Use `paranoid: true` for User, ShopOrder, Delivery (soft deletes)

### Error Handling (`middleware/errorHandler.js`)
- Sequelize errors auto-handled: `ValidationError`, `UniqueConstraintError`, `ForeignKeyConstraintError`
- Custom logic errors: throw `ApiError(400, 'message')`
- Operational errors shown to client; non-operational masked in production

### Environment Variables
Required for DB: `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_SSL`, `DB_SSL_REJECT_UNAUTHORIZED`, `DB_TIMEZONE`
Optional: `DB_POOL_MAX` (default 20), `NODE_ENV` (default development)

## Configuration & Logging

- Config: `config/database.js` — manages pool, SSL, Sequelize initialization
- Logging: `utils/logger.js` — Winston logger, used in error handlers and request middleware
- Swagger docs: `openapi.yaml` served at `/api-docs`
- App initialization: `app.js` sets up middleware; server starts in `server.js`

## Common Tasks

**Add new entity:**
1. Create migration: `npm run migration:create -- --name=create-tablename`
2. Create model in `models/` with Sequelize definition
3. Define associations in `models/index.js`
4. Create controller in `controllers/`
5. Create routes in `routes/`
6. Wire routes in `app.js`
7. Create integration test in `tests/integration/api/`

**Debug failing tests:** Check `tests/testUtils.js` for test data helpers; ensure `npm run db:migrate` ran. Tests destructively clear DB each run.

**Database issues:** Run `npm run rds:verify` for connection diagnostics; check `.env` has correct credentials and SSL is configured.

## Production Notes

- PM2 config: `ecosystem.config.js`
- Migrations auto-run on deploy (optional)
- Non-operational errors masked in production (see errorHandler)
- Pool settings tuned for AWS Aurora (20 max connections)
