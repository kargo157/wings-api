# Wings API - Poultry Logistics Management System

A Node.js backend application using Express and Sequelize ORM to manage a poultry logistics system with support for users, vehicles, poultry farms, hen types, shops, and shop orders.

## Features

- **8 Core Entities**: User, Vehicle, PoultryFarm, HenType, Shop, ShopOrder, ShopOrderDetail, HenDelivery
- **Complete REST API**: CRUD operations for all entities
- **Sequelize ORM**: Database abstraction with migrations and seeding
- **Soft Deletes**: Critical entities use paranoid mode to prevent accidental data loss
- **Associations**: Proper relationships between shops, orders, vehicles, and delivery data
- **Eager Loading**: Fetch related data efficiently
- **Error Handling**: Comprehensive validation and error responses
- **Environment-based Config**: Easy switching between SQLite, MySQL, and PostgreSQL

## Prerequisites

- **Node.js**: v16 or higher (LTS recommended)
- **npm**: v7 or higher
- **Database**: SQLite (default, no setup needed) or MySQL/PostgreSQL (optional)

## Installation

1. **Clone the repository** (if applicable) or navigate to the project directory:
   ```bash
   cd wings-api
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure environment variables**:
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` to configure your database settings. The default configuration uses SQLite:
   ```env
   PORT=3000
   NODE_ENV=development
   DB_DIALECT=sqlite
   DB_STORAGE=./database.sqlite
   DB_LOGGING=true
   DB_FORCE_SYNC=false
   ```

   For **MySQL** or **PostgreSQL**, update the `.env` file:
   ```env
   DB_DIALECT=mysql
   DB_HOST=localhost
   DB_PORT=3306
   DB_NAME=wings_api
   DB_USER=root
   DB_PASSWORD=your_password
   ```

4. **Seed the database** with sample data:
   ```bash
   npm run seed
   ```

## Running the Application

### Development Mode (with auto-restart)
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

The server will start on `http://localhost:3000` (or the port specified in `.env`).

## API Documentation (Swagger UI)

The API includes interactive documentation powered by Swagger UI. Once the server is running, you can:

- **View Documentation**: Navigate to `http://localhost:3000/api-docs` in your browser
- **Explore Endpoints**: Browse all available API endpoints organized by category (Users, Vehicles, Shops, Orders, etc.)
- **Test APIs**: Try out API calls directly from the browser interface
- **View Schemas**: See detailed request/response models and data types

The OpenAPI 3.0 specification is defined in `openapi.yaml` at the project root.

## Project Structure

```
wings-api/
├── config/
│   └── database.js          # Sequelize configuration
├── models/
│   ├── index.js             # Model aggregation and associations
│   ├── User.js              # User model
│   ├── Vehicle.js           # Vehicle model
│   ├── PoultryFarm.js       # Poultry farm model
│   ├── HenType.js           # Hen type model
│   ├── Shop.js              # Shop model
│   ├── ShopOrder.js         # Shop order model
│   ├── ShopOrderDetail.js   # Order line items model
│   └── HenDelivery.js       # Delivery data model
├── controllers/
│   ├── userController.js
│   ├── vehicleController.js
│   ├── poultryFarmController.js
│   ├── henTypeController.js
│   ├── shopController.js
│   └── orderController.js
├── routes/
│   ├── userRoutes.js
│   ├── vehicleRoutes.js
│   ├── poultryFarmRoutes.js
│   ├── henTypeRoutes.js
│   ├── shopRoutes.js
│   └── orderRoutes.js
├── middleware/
│   └── errorHandler.js      # Error handling middleware
├── seeders/
│   └── seedData.js          # Database seeding script
├── .env                     # Environment variables (not in git)
├── .env.example             # Environment variables template
├── .gitignore
├── package.json
├── server.js                # Express app entry point
└── README.md
```

## API Endpoints

### Root Endpoint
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
- `POST /api/orders` - Create a new order (with order details)
- `GET /api/orders` - Get all orders (includes shop, vehicle, and order details)
- `GET /api/orders/:id` - Get order by ID (includes all related data)
- `PUT /api/orders/:id` - Update order
- `DELETE /api/orders/:id` - Delete order (soft delete)

### Delivery Data
- `POST /api/orders/:id/delivery` - Add delivery data to an order
- `GET /api/orders/:id/delivery` - Get delivery data for an order

## Example API Usage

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

### Create an Order with Order Details
```bash
curl -X POST http://localhost:3000/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "shopName": "City Fresh Mart",
    "shopCode": "SH001",
    "shopId": 1,
    "status": "pending",
    "orderDate": "2024-12-24",
    "scheduledDeliveryDate": "2024-12-25",
    "orderDetails": [
      {
        "henType": "BROILER",
        "birdCount": 100,
        "weightKg": 150.0
      },
      {
        "henType": "LAYER",
        "birdCount": 50,
        "weightKg": 75.0
      }
    ]
  }'
```

### Get All Orders with Related Data
```bash
curl http://localhost:3000/api/orders
```

### Add Delivery Data
```bash
curl -X POST http://localhost:3000/api/orders/{orderId}/delivery \
  -H "Content-Type: application/json" \
  -d '{
    "henType": "BROILER",
    "quantity": 100,
    "totalWeightKg": 150.5,
    "amountReceived": 22575.0,
    "paymentMethod": "cash",
    "deliveryDate": "2024-12-24T10:30:00"
  }'
```

## Database Models

### Associations
- **Shop** `hasMany` **ShopOrder**
- **ShopOrder** `belongsTo` **Shop**
- **Vehicle** `hasMany` **ShopOrder**
- **ShopOrder** `belongsTo` **Vehicle**
- **ShopOrder** `hasMany` **ShopOrderDetail**
- **ShopOrderDetail** `belongsTo` **ShopOrder**
- **ShopOrder** `hasMany` **HenDelivery**
- **HenDelivery** `belongsTo` **ShopOrder**

### Soft Deletes
The following models use soft deletes (paranoid mode):
- User
- Vehicle
- Shop
- ShopOrder

Instead of being permanently deleted, records are marked with a `deletedAt` timestamp and excluded from normal queries.

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | 3000 |
| `NODE_ENV` | Environment mode | development |
| `DB_DIALECT` | Database type (sqlite/mysql/postgres) | sqlite |
| `DB_STORAGE` | SQLite database file path | ./database.sqlite |
| `DB_HOST` | Database host (MySQL/PostgreSQL) | localhost |
| `DB_PORT` | Database port (MySQL/PostgreSQL) | 3306 |
| `DB_NAME` | Database name (MySQL/PostgreSQL) | wings_api |
| `DB_USER` | Database user (MySQL/PostgreSQL) | root |
| `DB_PASSWORD` | Database password (MySQL/PostgreSQL) | - |
| `DB_LOGGING` | Enable SQL query logging | true |
| `DB_FORCE_SYNC` | Force sync (drops tables) | false |

## Troubleshooting

### Database Connection Issues
- For SQLite: Ensure the application has write permissions in the project directory
- For MySQL/PostgreSQL: Verify database credentials and that the database server is running

### Port Already in Use
Change the `PORT` in `.env` file to an available port.

### Seed Data Already Exists
The seed script uses `force: true` and will drop existing tables. To preserve data, comment out `force: true` in `seeders/seedData.js`.

## License

ISC

## Author

Wings API Team