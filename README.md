# Wings API - Poultry Logistics Management System

A production-ready Node.js backend application using Express and Sequelize ORM to manage a poultry logistics system with AWS Aurora PostgreSQL database.

## 🚀 Features

- **8 Core Entities**: User, Vehicle, PoultryFarm, HenType, Shop, ShopOrder, ShopOrderDetail, Delivery
- **Complete REST API**: Full CRUD operations for all entities
- **AWS Aurora PostgreSQL**: Production-grade relational database with RDS
- **Sequelize ORM**: Database migrations, seeding, and model management
- **SSL Security**: Encrypted database connections using AWS RDS certificates
- **Connection Pooling**: Optimized database connection management
- **Soft Deletes**: Critical entities use paranoid mode to prevent accidental data loss
- **Swagger Documentation**: Interactive API documentation at `/api-docs`
- **Error Handling**: Comprehensive validation and error responses
- **Environment-based Config**: Secure credential management with `.env`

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
├── config/
│   ├── config.js              # Sequelize CLI configuration
│   ├── database.js            # Main database connection
│   └── rds-ca-bundle.pem      # AWS RDS SSL certificate
├── models/
│   ├── index.js               # Model aggregation and associations
│   ├── User.js                # User model
│   ├── Vehicle.js             # Vehicle model
│   ├── PoultryFarm.js         # Poultry farm model
│   ├── HenType.js             # Hen type model
│   ├── Shop.js                # Shop model
│   ├── ShopOrder.js           # Shop order model
│   ├── ShopOrderDetail.js     # Order line items model
│   └── Delivery.js            # Delivery data model
├── controllers/               # Business logic for each entity
├── routes/                    # API route definitions
├── migrations/                # Database migration files
├── seeders/                   # Database seed files
├── middleware/
│   └── errorHandler.js        # Global error handling
├── scripts/
│   ├── downloadRdsCertificate.js    # SSL cert downloader
│   └── verifyRdsConnection.js       # Connection verification
├── .env                       # Environment variables (git-ignored)
├── .env.example               # Environment template
├── .sequelizerc               # Sequelize CLI configuration
├── openapi.yaml               # OpenAPI 3.0 specification
├── package.json
├── server.js                  # Express app entry point
└── README.md
```

## 🔌 API Endpoints

### Health Check
- `GET /` - API information and available endpoints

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
- `POST /api/shops` - Create a new shop
- `GET /api/shops` - Get all shops
- `GET /api/shops/:id` - Get shop by ID
- `PUT /api/shops/:id` - Update shop
- `DELETE /api/shops/:id` - Delete shop (soft delete)

### Shop Orders
- `POST /api/orders` - Create a new order
- `GET /api/orders` - Get all orders (with related data)
- `GET /api/orders/:id` - Get order by ID
- `PUT /api/orders/:id` - Update order
- `DELETE /api/orders/:id` - Delete order (soft delete)

### Deliveries
- `POST /api/deliveries` - Create a new delivery
- `GET /api/deliveries` - Get all deliveries
- `GET /api/deliveries/:id` - Get delivery by ID
- `PUT /api/deliveries/:id` - Update delivery
- `DELETE /api/deliveries/:id` - Delete delivery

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

## 🗄️ Database Models & Associations

### Relationships

- **Shop** `hasMany` **ShopOrder**
- **ShopOrder** `belongsTo` **Shop**
- **Vehicle** `hasMany` **ShopOrder**
- **ShopOrder** `belongsTo` **Vehicle**
- **ShopOrder** `hasMany` **ShopOrderDetail**
- **ShopOrderDetail** `belongsTo` **ShopOrder**
- **ShopOrder** `hasOne` **Delivery**
- **Delivery** `belongsTo` **ShopOrder**

### Soft Deletes

The following models use soft deletes (paranoid mode):
- User
- Vehicle
- Shop
- ShopOrder

Records are marked with a `deletedAt` timestamp instead of being permanently deleted.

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
| `npm run db:migrate` | Run all pending migrations |
| `npm run db:migrate:undo` | Undo last migration |
| `npm run db:migrate:status` | Check migration status |
| `npm run db:seed` | Run all seeders |
| `npm run db:seed:undo:all` | Undo all seeders |
| `npm run rds:download-cert` | Download AWS RDS SSL certificate |
| `npm run rds:test` | Test RDS connection |
| `npm run rds:verify` | Comprehensive RDS connection verification |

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