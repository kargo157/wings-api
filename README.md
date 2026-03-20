# Wings API - Poultry Logistics Management System

A production-ready Node.js backend application using Express and Sequelize ORM to manage a poultry logistics system with AWS Aurora PostgreSQL database.

## 🚀 Features

- **12 Core Entities**: User, Vehicle, PoultryFarm, HenType, Shop, ShopOrder, Delivery, PoultryOrder, Collection, DeliveryExpense, Rate, RateDetail
- **Complete REST API**: Full CRUD operations for all entities
- **OpenAPI 3.0 Spec**: Interactive Swagger docs auto-generated from `openapi.yaml` (v1.3.0)
- **AWS Aurora PostgreSQL**: Production-grade relational database with RDS
- **Sequelize ORM**: Database migrations, seeding, and model management
- **SSL Security**: Encrypted database connections using AWS RDS certificates
- **Connection Pooling**: Optimized database connection management
- **Soft Deletes**: Critical entities use paranoid mode (User, Vehicle, Shop, ShopOrder, Rate)
- **Swagger Documentation**: Interactive API documentation at `/api-docs`
- **Error Handling**: Comprehensive Sequelize-aware validation and error responses
- **Environment-based Config**: Secure credential management with `.env`
- **Rates Management**: Date-unique pricing records with nested per-hen-type rate details

## 📋 Prerequisites

- **Node.js**: v16 or higher (v18+ recommended)
- **npm**: v7 or higher
- **AWS RDS**: Aurora PostgreSQL cluster (or PostgreSQL RDS instance)
- **AWS Account**: With appropriate IAM permissions

## 🔧 Installation

### 1. Clone and Install

```bash
cd wings-api
npm install
```

### 2. Configure Environment Variables

Copy the example environment file:

```bash
cp .env.example .env
```

Edit `.env` and add your AWS Aurora PostgreSQL credentials:

```env
# ===========================================
# AWS AURORA POSTGRESQL RDS CONFIGURATION
# ===========================================

# Database Connection (Required)
DB_HOST=your-aurora-cluster.cluster-xxxxx.region.rds.amazonaws.com
DB_PORT=5432
DB_NAME=wings_production
DB_USER=postgres
DB_PASSWORD=your_secure_password

# SSL Configuration (Required for RDS)
DB_SSL=true
DB_SSL_REJECT_UNAUTHORIZED=false

# ===========================================
# APPLICATION SETTINGS
# ===========================================

# Environment
NODE_ENV=development
PORT=3000

# Database Timezone
DB_TIMEZONE=+05:30
```

### 3. Download RDS SSL Certificate

```bash
npm run rds:download-cert
```

This downloads the AWS RDS CA certificate bundle required for secure SSL connections.

### 4. Test Database Connection

```bash
npm run rds:test
```

You should see:
```
✓ AWS Aurora PostgreSQL connection established
  Database: wings_production
  Host: your-aurora-cluster.cluster-xxxxx.region.rds.amazonaws.com
  Port: 5432
  Pool Max: 20
  SSL: Enabled
```

### 5. Run Migrations

```bash
npm run db:migrate
```

This creates all database tables with proper schema and relationships.

### 6. Seed Database (Optional)

```bash
npm run db:seed
```

Populates the database with sample data for testing.

## 🏃 Running the Application

### Development Mode (with auto-restart)

```bash
npm run dev
```

### Production Mode

```bash
npm start
```

The server will start on `http://localhost:3000` (or the port specified in `.env`).

## 📚 API Documentation

Interactive Swagger documentation is available at:

```
http://localhost:3000/api-docs
```

Features:
- Browse all available endpoints
- Test API calls directly from the browser
- View request/response schemas
- See detailed examples

## 🗂️ Project Structure

```
wings-api/
├── app.js                     # Express app setup (middleware, routes, error handler)
├── server.js                  # Entry point — DB connect + start HTTP server
├── openapi.yaml               # OpenAPI 3.0 spec v1.3.0 (Swagger source of truth)
├── config/
│   ├── config.js              # Sequelize CLI configuration (dev/test/prod)
│   ├── database.js            # Sequelize instance (pooling, SSL, retry logic)
│   └── rds-ca-bundle.pem      # AWS RDS SSL certificate
├── models/
│   ├── index.js               # Model aggregation and associations
│   ├── User.js                # Soft delete (paranoid)
│   ├── Vehicle.js             # Soft delete (paranoid)
│   ├── PoultryFarm.js
│   ├── HenType.js             # Hen breed catalog
│   ├── Shop.js                # Soft delete (paranoid); zone/city/district/state fields
│   ├── ShopOrder.js           # UUID PK; soft delete; driverId, assignedVehicleId
│   ├── Delivery.js            # UUID PK; JSON field for hen delivery details
│   ├── PoultryOrder.js        # Virtual fields: sinkage, billing amounts
│   ├── Collection.js          # UUID PK; multi-source (Shop/Vehicle); multi-mode payments
│   ├── DeliveryExpense.js     # UUID PK; virtual fields: kmDifference, totalExpense
│   ├── Rate.js                # Date (unique), VENCOB, CTBTA, CPWA; soft delete
│   └── RateDetail.js          # henTypeId, tentativeRate, avgWeightPerHen
├── controllers/               # Business logic — one file per domain
│   ├── userController.js
│   ├── vehicleController.js
│   ├── poultryFarmController.js
│   ├── henTypeController.js
│   ├── shopController.js
│   ├── orderController.js           # ShopOrder + bulk-assign-poultry
│   ├── deliveryController.js        # Delivery tracking; summary uses orderDate
│   ├── poultryOrderController.js    # Pricing logic (sinkage, billing amounts)
│   ├── deliveryRouteController.js   # Route planning (API exists; UI screen removed)
│   ├── collectionController.js      # Payment collection (Shop/Vehicle sources)
│   ├── DeliveryExpenseController.js
│   ├── poultryStatsController.js    # Aggregated reporting
│   └── rateController.js            # Rates + RateDetails CRUD
├── routes/                    # Express route definitions (thin, call controllers)
├── migrations/                # Sequelize migrations (one per table/change)
├── seeders/                   # Sample data (mirrors migration order)
├── middleware/
│   ├── errorHandler.js        # Global error handler (Sequelize-aware)
│   └── validate.js            # Joi request validation middleware
├── tests/
│   ├── setup.js               # Jest setup — DB sync and cleanup
│   ├── testUtils.js           # Helper functions for creating test data
│   ├── units/                 # Unit tests (models, controllers, middleware)
│   └── integration/           # Integration API tests
├── utils/
│   ├── ApiError.js            # Custom error class with statusCode
│   ├── catchAsync.js          # Wraps async controllers to catch rejections
│   ├── logger.js              # Winston logger (files + console)
│   ├── modelHelpers.js        # Enum normalization utilities
│   ├── poultryCalculations.js # Weight aggregation + order status updates
│   └── priceCalculations.js   # Order amount = (billing - discount) × weight
├── scripts/
│   ├── force-db-reset.js      # Full DB wipe → migrate → seed
│   ├── downloadRdsCertificate.js
│   └── verifyRdsConnection.js
├── .env                       # Local credentials (git-ignored)
├── .env.example               # Template — copy to .env
├── .env.test                  # Test database configuration
├── .sequelizerc               # Tells Sequelize-CLI where migrations/seeders live
├── ecosystem.config.js        # PM2 configuration
└── jest.config.js             # Jest test framework configuration
```

## 🔌 API Endpoints

### Health Check
- `GET /` - API information and available endpoints
- `GET /api-docs` - Swagger UI (interactive docs)

### Users
- `POST /api/users` - Create a new user
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user (soft delete)

### Vehicles
- `POST /api/vehicles` - Create a new vehicle
- `GET /api/vehicles` - Get all vehicles
- `GET /api/vehicles/:id` - Get vehicle by ID
- `PUT /api/vehicles/:id` - Update vehicle
- `DELETE /api/vehicles/:id` - Delete vehicle (soft delete)

### Poultry Farms
- `POST /api/poultry-farms` - Create a new poultry farm
- `GET /api/poultry-farms` - Get all poultry farms
- `GET /api/poultry-farms/:id` - Get poultry farm by ID
- `PUT /api/poultry-farms/:id` - Update poultry farm
- `DELETE /api/poultry-farms/:id` - Delete poultry farm

### Hen Types
- `POST /api/hen-types` - Create a new hen type
- `GET /api/hen-types` - Get all hen types
- `GET /api/hen-types/:id` - Get hen type by ID
- `PUT /api/hen-types/:id` - Update hen type
- `DELETE /api/hen-types/:id` - Delete hen type

### Shops
- `POST /api/shops` - Create a new shop (zone/city/district/state address fields)
- `GET /api/shops` - Get all shops
- `GET /api/shops/:id` - Get shop by ID
- `PUT /api/shops/:id` - Update shop
- `DELETE /api/shops/:id` - Delete shop (soft delete)

### Shop Orders
- `POST /api/orders` - Create a new shop order
- `GET /api/orders` - Get all orders (with related data)
- `GET /api/orders/:id` - Get order by ID
- `PUT /api/orders/:id` - Update order (vehicle/driver assignment, status)
- `PATCH /api/orders/bulk-assign-poultry` - Bulk assign poultry order code to multiple shop orders
- `DELETE /api/orders/:id` - Delete order (soft delete)

### Poultry Orders
- `POST /api/poultry-orders` - Create a new poultry order
- `GET /api/poultry-orders` - Get all poultry orders
- `GET /api/poultry-orders/:id` - Get poultry order by ID
- `PUT /api/poultry-orders/:id` - Update poultry order
- `DELETE /api/poultry-orders/:id` - Delete poultry order

### Deliveries
- `POST /api/deliveries` - Create a new delivery
- `GET /api/deliveries` - Get all deliveries
- `GET /api/deliveries/summary` - Daily delivery summary by vehicle (grouped by shop order's `orderDate`)
- `GET /api/deliveries/:id` - Get delivery by ID
- `PUT /api/deliveries/:id` - Update delivery (weight, status)
- `DELETE /api/deliveries/:id` - Delete delivery

### Collections
- `POST /api/collections` - Record a new collection payment (supports partial, Shop or Vehicle source)
- `GET /api/collections` - All shops with collection summaries and individual records
- `GET /api/collections/by-shop` - Collections grouped by shop
- `GET /api/collections/by-vehicle` - Collections grouped by vehicle/driver
- `GET /api/collections/order/:orderId` - Collection history for a specific order
- `PUT /api/collections/:id` - Update a collection record
- `DELETE /api/collections/:id` - Cancel (soft-cancel) a collection record

### Delivery Expenses
- `POST /api/delivery-expenses` - Create a delivery expense
- `GET /api/delivery-expenses` - Get all expenses
- `GET /api/delivery-expenses/:id` - Get expense by ID
- `PUT /api/delivery-expenses/:id` - Update expense
- `DELETE /api/delivery-expenses/:id` - Delete expense

### Rates
- `POST /api/rates` - Create a rate record with nested rate details (date must be unique)
- `GET /api/rates` - Get all rates (with eager-loaded rateDetails + henType)
- `GET /api/rates/:id` - Get rate by ID
- `PUT /api/rates/:id` - Update rate and/or details (transaction)
- `DELETE /api/rates/:id` - Soft delete rate (cascades to rate_details)

### Poultry Stats
- `GET /api/poultry-stats` - Aggregated poultry statistics

### Delivery Routes *(API preserved; UI screen removed)*
- `GET /api/delivery-routes` - List routes
- `POST /api/delivery-routes` - Assign shops to a route
- `GET /api/delivery-routes/available-orders` - Orders not yet assigned to a route
- `GET /api/delivery-routes/by-vehicle` - Deliveries grouped by vehicle

## 📝 Example Usage

### Create a User

```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{
    "username": "johndoe",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "phone": "+91-9999999999",
    "role": "driver",
    "status": "active"
  }'
```

### Create an Order

```bash
curl -X POST http://localhost:3000/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "orderCode": "ORD-2026-0001",
    "shopId": "shop-uuid",
    "vehicleId": "vehicle-uuid",
    "status": "pending",
    "orderDate": "2026-01-13",
    "scheduledDeliveryDate": "2026-01-14"
  }'
```

## 🧪 Testing

This project includes comprehensive test coverage with unit and integration tests using Jest.

### Test Types

1. **Unit Tests** (`tests/units/`) - Test individual components in isolation
   - Model tests: Data validation, virtual fields, setters
   - Controller tests: Business logic, error handling, response formats
   
2. **Integration Tests** (`tests/integration/api/`) - End-to-end API tests
   - Full request/response cycle
   - Database interaction validation
   - Error handling verification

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

# Run specific test suite
npm run test:models
npm run test:controllers
npm run test:api

# Generate coverage report
npm run test:coverage
```

### Test Configuration

- **Test Framework**: Jest (v29.7.0)
- **HTTP Testing**: Supertest for API requests
- **Setup**: [tests/setup.js](./tests/setup.js) - Database initialization and cleanup
- **Utilities**: [tests/testUtils.js](./tests/testUtils.js) - Helper functions for creating test data
- **Test Timeout**: 30 seconds (defined in `jest.config.js`)
- **Database**: Tests use separate database (specified in `.env.test`)

### Test Database Setup

Tests automatically:
1. Sync database schema before all tests
2. **Clear all tables before each test** to ensure clean state
3. Close database connection after all tests complete

```javascript
// Example test structure
describe('User API - Integration Tests', () => {
  it('should create a user with valid data', async () => {
    const userData = { username: 'john', ... };
    const response = await request(app).post('/api/users').send(userData);
    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
  });
});
```

### Test Utilities

Use provided helpers from [testUtils.js](./tests/testUtils.js):

```javascript
// Create test user
const user = await createTestUser({ role: 'driver' });

// Create multiple test users
const users = await createTestUsers(5);

// Verify response format
verifySuccessResponse(response, 201);
verifyErrorResponse(response, 400);

// Access valid/invalid test data
const { validUserData, invalidUserData } = require('./testUtils');
```

### Important Test Notes

- **Database is destructively cleared** before each test - this ensures test isolation
- Always ensure `npm run db:migrate` has been run before testing
- Tests respect `.env.test` file for test-specific configuration
- Use `createTestUser()` and similar helpers to generate realistic test data with unique values

## ⚙️ Error Handling & Response Format

### Response Structure

All API responses follow a consistent format:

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
  "error": "Error Type",
  "message": "Human-readable error message",
  "details": [ /* Optional: validation or constraint details */ ]
}
```

### Error Handling Architecture

1. **Controller Layer**: Wrap handlers with `catchAsync()` middleware
   - Automatically catches and passes errors to error handler
   - Throw `ApiError(statusCode, message)` for custom errors

2. **Error Handler Middleware** ([middleware/errorHandler.js](./middleware/errorHandler.js))
   - Handles Sequelize validation errors with detailed field information
   - Catches unique constraint violations with helpful messages
   - Masks non-operational errors in production
   - Logs errors with context (method, URL, body, stack)

3. **Built-in Sequelize Error Handling**
   - `ValidationError` → 400 with field details
   - `UniqueConstraintError` → 409 Conflict with duplicate info
   - `ForeignKeyConstraintError` → 400 with constraint info

### Example Error Handling

```javascript
// In controller
const getUserById = catchAsync(async (req, res) => {
    const user = await User.findByPk(req.params.id);
    
    if (!user) {
        // Throw error - catchAsync will pass to error handler
        throw new ApiError(404, 'User not found');
    }
    
    res.status(200).json({ success: true, data: user });
});
```

## 🛠️ Utility Functions

### Model Helpers ([utils/modelHelpers.js](./utils/modelHelpers.js))

**Enum Case-Insensitive Setter**:
Handle user input variations for enum fields:
```javascript
role: {
    type: DataTypes.ENUM('driver', 'manager', 'admin'),
    set: setEnumCaseInsensitive('role')  // Accepts 'Driver', 'DRIVER', 'driver'
}
```

Normalizes common variations:
- `'out for delivery'` → `'Out For Delivery'`
- `'ordered'` → `'Ordered'`
- `'cancelled'` → `'Cancelled'`

### Calculation Utilities

**Price Calculations** ([utils/priceCalculations.js](./utils/priceCalculations.js)):
- `updateOrderAmount(orderId)` - Calculates and updates ShopOrder amount
- Formula: `(poultryOrder.billingPrice - shop.discountPrice) * delivery.totalWeightKg`

**Poultry Calculations** ([utils/poultryCalculations.js](./utils/poultryCalculations.js)):
- `updatePoultryOrderDeliveredWeight(poultryOrderCode)` - Recalculates delivered weight from all linked ShopOrders

### Logging ([utils/logger.js](./utils/logger.js))

Winston-based structured logging:
- Logs written to `logs/` directory
- Combined format with timestamps
- Metadata support for context

## 🗄️ Database Models & Associations

### Schema Diagram

```
PoultryFarm ──< PoultryOrder >── Vehicle
                    │                └── DeliveryExpense
                    │
                    └──< ShopOrder >── Shop ──< Collection
                              │
                              └── Delivery

Rate ──< RateDetail >── HenType
```

### Key Relationships

- **Shop** `hasMany` **ShopOrder**, `hasMany` **Collection**
- **ShopOrder** `belongsTo` **Shop**, `belongsTo` **Vehicle**, `belongsTo` **User** (driver)
- **ShopOrder** `hasOne` **Delivery**
- **PoultryOrder** `hasMany` **ShopOrder**
- **PoultryOrder** `belongsTo` **PoultryFarm**, `belongsTo` **Vehicle**
- **Vehicle** `hasMany` **DeliveryExpense**
- **Rate** `hasMany` **RateDetail**
- **RateDetail** `belongsTo` **Rate**, `belongsTo` **HenType**

### Soft Deletes (paranoid mode)

The following models use soft deletes — records get a `deletedAt` timestamp instead of being permanently deleted:
- User
- Vehicle
- Shop
- ShopOrder
- Rate *(RateDetails cascade-delete with parent Rate)*

### Table Summary

| Table | PK Type | Notes |
|---|---|---|
| `users` | INT (auto) | Roles: driver, manager, admin, owner |
| `vehicles` | INT (auto) | registrationNumber, vehicleType |
| `hen_types` | INT (auto) | Lookup/catalog; code + name |
| `poultry_farms` | INT (auto) | Farm name, location |
| `shops` | INT (auto) | zone, city, district, state; discountPrice, choosePrice |
| `shop_orders` | UUID | driverId, assignedVehicleId, amount (calculated), status |
| `deliveries` | UUID | JSON field for hen delivery details, totalWeightKg |
| `poultry_orders` | INT (auto) | Virtual: sinkageWeight, billingPrice, totalDeliveredWeight |
| `collections` | UUID | source (Shop/Vehicle), status (Collected/Verified/Cancelled) |
| `delivery_expenses` | UUID | Virtual: kmDifference, totalExpense |
| `rates` | INT (auto) | date (unique), vencob, ctbta, cpwa; soft delete |
| `rate_details` | INT (auto) | rateId, henTypeId, tentativeRate, avgWeightPerHen |

## 🔐 Required Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `DB_HOST` | Aurora cluster endpoint | `wings.cluster-xxxxx.region.rds.amazonaws.com` |
| `DB_PORT` | PostgreSQL port | `5432` |
| `DB_NAME` | Database name | `wings_production` |
| `DB_USER` | Database username | `postgres` |
| `DB_PASSWORD` | Database password | `your_secure_password` |
| `DB_SSL` | Enable SSL connection | `true` |
| `DB_SSL_REJECT_UNAUTHORIZED` | Reject unauthorized certs | `false` (for AWS RDS) |
| `NODE_ENV` | Environment mode | `development` / `production` |
| `PORT` | Server port | `3000` |
| `DB_TIMEZONE` | Database timezone | `+05:30` (IST) |

### Optional Environment Variables

| Variable | Description | Default | Example |
|----------|-------------|---------|---------|
| `LOG_LEVEL` | Winston logger level | `info` | `debug` / `warn` / `error` |
| `DB_POOL_MAX` | Max connections in pool | `20` | `25` |
| `DB_POOL_MIN` | Min connections in pool | `5` | `2` |
| `DB_POOL_ACQUIRE` | Timeout for acquiring connection | `60000` | `30000` |
| `DB_POOL_IDLE` | Idle timeout | `10000` | `5000` |
| `DB_POOL_MAX_USES` | Max uses per connection | `1000` | `500` |
| `DB_FORCE_SYNC` | Force sync DB on startup | `false` | `true` (dev only) |
| `DB_LOGGING` | Enable Sequelize query logging | `true` | `false` (for production) |

## 🔧 AWS RDS Setup Guide

### 1. Create Aurora PostgreSQL Cluster

1. Go to AWS RDS Console
2. Click "Create database"
3. Choose **Amazon Aurora** with **PostgreSQL compatibility**
4. Select **Serverless v2** or **Provisioned** based on your needs
5. Configure settings:
   - **DB cluster identifier**: `wings-db`
   - **Master username**: `postgres`
   - **Master password**: (create a strong password)
   - **DB instance class**: `db.t3.medium` or higher
   - **VPC**: Choose or create a VPC
   - **Public access**: Yes (for development) or No (for production with VPN/bastion)

### 2. Configure Security Group

1. Go to EC2 > Security Groups
2. Find your RDS security group
3. Add inbound rule:
   - **Type**: PostgreSQL
   - **Protocol**: TCP
   - **Port**: 5432
   - **Source**: Your IP address (for development) or VPC CIDR (for production)

### 3. Get Connection Details

1. Go to RDS > Databases > Your cluster
2. Copy the **Endpoint** (Writer instance)
3. Update `DB_HOST` in `.env` with this endpoint

### 4. Create Database

Connect to your Aurora cluster and create the database:

```sql
CREATE DATABASE wings_production;
```

## 🛠️ Available NPM Scripts

| Command | Description |
|---------|-------------|
| `npm start` | Start server in production mode |
| `npm run dev` | Start server with auto-reload (nodemon) |
| `npm test` | Run all tests (unit + integration) with coverage |
| `npm run test:watch` | Run tests in watch mode |
| `npm run test:unit` | Run unit tests only (controllers, models) |
| `npm run test:integration` | Run integration API tests |
| `npm run test:models` | Run model-specific tests |
| `npm run test:controllers` | Run controller-specific tests |
| `npm run test:api` | Run API integration tests |
| `npm run test:coverage` | Generate test coverage report |
| `npm run db:migrate` | Run all pending migrations |
| `npm run db:migrate:undo` | Undo last migration |
| `npm run db:migrate:status` | Check migration status |
| `npm run db:seed` | Run all seeders |
| `npm run db:seed:undo:all` | Undo all seeders |
| `npm run migration:create` | Create new migration file |
| `npm run seed:create` | Create new seeder file |
| `npm run db:force-reset` | Force reset database (dev only) |
| `npm run rds:download-cert` | Download AWS RDS SSL certificate |
| `npm run rds:test` | Test RDS connection |
| `npm run rds:verify` | Comprehensive RDS connection verification |
| `npm run pm2:start` | Start app with PM2 (development) |
| `npm run pm2:start:prod` | Start app with PM2 (production) |
| `npm run pm2:stop` | Stop PM2 app |
| `npm run pm2:restart` | Restart PM2 app |
| `npm run pm2:delete` | Delete PM2 app |
| `npm run pm2:monit` | Monitor PM2 app |
| `npm run pm2:logs` | View PM2 logs |

## ❗ Troubleshooting

### Connection Timeout to RDS

**Error**: `Error: connect ETIMEDOUT`

**Solutions**:
1. Check if your IP is whitelisted in RDS security group
2. Ensure RDS instance is set to "Publicly accessible" (for development)
3. Verify VPC and subnet configuration
4. Check if AWS Network ACLs allow port 5432

### SSL Connection Failed

**Error**: `SSL connection failed`

**Solutions**:
1. Run `npm run rds:download-cert` to download SSL certificate
2. Ensure `DB_SSL=true` in `.env`
3. Set `DB_SSL_REJECT_UNAUTHORIZED=false` for RDS

### Authentication Failed

**Error**: `password authentication failed`

**Solutions**:
1. Verify `DB_USER` and `DB_PASSWORD` in `.env`
2. Check RDS master credentials in AWS Console
3. Ensure database user has necessary privileges

### Database Does Not Exist

**Error**: `database "wings_production" does not exist`

**Solution**:
Connect to PostgreSQL and create the database:

```bash
psql -h your-aurora-endpoint -U postgres
CREATE DATABASE wings_production;
```

### Migration Errors

**Error**: `Unable to connect to database`

**Solutions**:
1. Run `npm run rds:test` to verify connection
2. Check `.sequelizerc` and `config/config.js` are present
3. Ensure migrations folder exists

### Port Already in Use

**Error**: `EADDRINUSE: address already in use`

**Solution**:
Change `PORT` in `.env` to an available port (e.g., 3001, 8000).

## 🔒 Security Best Practices

1. **Never commit `.env`** - It contains sensitive credentials
2. **Use strong passwords** - For RDS master user
3. **Restrict IP access** - Limit RDS security group to specific IPs
4. **Enable SSL** - Always use encrypted connections
5. **Rotate credentials** - Regularly update database passwords
6. **Use IAM authentication** - Consider RDS IAM authentication for production
7. **Enable encryption at rest** - Use AWS KMS for RDS encryption
8. **Regular backups** - Configure automated RDS backups

## 📊 Performance Optimization

1. **Connection Pooling**: Configured with min/max connections
2. **Query Optimization**: Use proper indexes and eager loading
3. **Caching**: Consider implementing Redis for frequently accessed data
4. **Read Replicas**: Use Aurora read replicas for read-heavy workloads
5. **Monitoring**: Enable RDS Performance Insights

## 📖 Documentation

- **API Docs**: http://localhost:3000/api-docs
- **OpenAPI Spec**: See `openapi.yaml`
- **Sequelize Docs**: https://sequelize.org/
- **AWS RDS Docs**: https://docs.aws.amazon.com/rds/

## 📄 License

ISC

## 👥 Contributing

This is a private project. For questions or issues, contact the development team.

## 🆘 Support

For technical support or questions:
1. Check the Troubleshooting section above
2. Review server logs in `logs/` directory
3. Run `npm run rds:verify` for detailed connection diagnostics
4. Contact the development team
