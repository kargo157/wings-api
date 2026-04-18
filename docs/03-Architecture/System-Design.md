# System Design

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                  React Frontend (wings)                      │
│          - MUI Components                                    │
│          - React Query (TanStack)                            │
│          - Axios HTTP Client                                 │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       │ HTTP/REST/JSON
                       │ (OpenAPI 3.0 Client)
                       │
┌──────────────────────▼──────────────────────────────────────┐
│            Express.js API Gateway (Port 3000)               │
│                                                              │
│  ├── Route Handlers                                         │
│  │   └── Map HTTP requests to controllers                   │
│  │                                                          │
│  ├── Middleware Stack                                       │
│  │   ├── Authentication (JWT/Bearer tokens)                 │
│  │   ├── Request Validation (Joi schemas)                   │
│  │   ├── Logging (Morgan + Winston)                         │
│  │   └── Error Handling                                     │
│  │                                                          │
│  └── Controller Layer                                       │
│      └── Business logic & request processing                │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       │ Sequelize ORM
                       │
┌──────────────────────▼──────────────────────────────────────┐
│               Data Access Layer                              │
│                                                              │
│  ├── Sequelize Models                                       │
│  │   └── Define tables & relationships                      │
│  │                                                          │
│  ├── Query Builders                                         │
│  │   └── Generate SQL from JavaScript                       │
│  │                                                          │
│  └── Hooks & Validations                                    │
│      └── Model-level business rules                         │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       │ PostgreSQL Driver (pg)
                       │
┌──────────────────────▼──────────────────────────────────────┐
│           PostgreSQL Database (Localhost:5432)              │
│                                                              │
│  ├── Tables                                                 │
│  │   ├── users, vehicles, shops, farms                      │
│  │   ├── orders, poultry_orders, deliveries                 │
│  │   ├── collections, rates, delivery_routes                │
│  │   └── ... (see [[Schema-Overview]])                      │
│  │                                                          │
│  ├── Relationships (Foreign Keys)                           │
│  │   └── Enforce data integrity                             │
│  │                                                          │
│  └── Constraints                                            │
│      ├── Primary Keys (unique identifiers)                  │
│      ├── Unique Constraints                                 │
│      ├── Check Constraints                                  │
│      └── Not Null Requirements                              │
└─────────────────────────────────────────────────────────────┘
```

## Request-Response Flow

```
1. CLIENT REQUEST
   └── HTTP POST /api/orders
       └── JSON Body: { shopCode, poultryOrderCode, ... }

2. EXPRESS GATEWAY
   ├── Route Handler matches /api/orders
   └── Passes to middlewares:
       ├── Authentication Middleware
       │   └── Verify JWT token in Authorization header
       ├── Request Validation Middleware  
       │   └── Validate body against orderValidation schema
       └── Logging Middleware
           └── Log request to Winston

3. CONTROLLER LAYER
   └── createOrder() handler:
       ├── Extract validated data from request
       ├── Check business rules
       └── Call Model/Service layer

4. DATA ACCESS LAYER
   └── Order.create() (Sequelize):
       ├── Prepare SQL INSERT statement
       ├── Validate model rules
       └── Execute query

5. DATABASE EXECUTION
   └── PostgreSQL:
       ├── Validate constraints (FK, UNIQUE, etc.)
       ├── Insert row into orders table
       ├── Return inserted row with ID
       └── Rollback on error

6. RESPONSE BACK
   └── Success: 201 Created
       └── Return: { success: true, data: { id, shopCode, ... } }
   └── Error: 400/500
       └── Return: { success: false, error: "Error message" }
```

## Directory Structure

```
wings-api/
├── routes/
│   ├── orderRoutes.js          # POST, GET, PATCH, DELETE /orders
│   ├── deliveryRoutes.js       # Delivery endpoints
│   ├── userRoutes.js           # User management
│   └── ... (one per resource)
│
├── controllers/
│   ├── orderController.js      # Business logic for orders
│   ├── deliveryController.js
│   ├── userController.js
│   └── ... (mirrors routes/)
│
├── models/
│   ├── Order.js                # Sequelize model
│   ├── Delivery.js
│   ├── User.js
│   └── ... (table definitions)
│
├── middlewares/
│   ├── authMiddleware.js       # JWT verification
│   ├── validationMiddleware.js # Joi schema validation
│   ├── errorHandler.js         # Global error handling
│   └── loggerMiddleware.js     # Request/response logging
│
├── validations/
│   ├── orderValidation.js      # Joi schemas for orders
│   ├── deliveryValidation.js
│   └── ... (validation schemas)
│
├── services/
│   ├── orderService.js         # Reusable business logic
│   ├── emailService.js         # Email notifications
│   └── ... (utility services)
│
├── config/
│   ├── database.js             # Sequelize config
│   ├── env.js                  # Environment variables
│   └── constants.js            # App constants
│
├── migrations/
│   ├── 001-create-users.js     # Database migrations
│   ├── 002-create-orders.js
│   └── ... (timestamped)
│
├── server.js                   # Express app entry point
├── package.json
├── openapi.yaml                # API specification
└── docs/                       # Documentation (this folder)
```

## Key Design Patterns

### 1. MVC (Model-View-Controller)

- **Route:** Defines HTTP endpoint URLs and methods
- **Controller:** Handles request logic and calls models
- **Model:** Represents database tables and relationships

### 2. Middleware Pattern

Request → Middleware Stack → Controller → Response

Each middleware can:
- Inspect request
- Validate data
- Authenticate user
- Log activity
- Handle errors

### 3. Separation of Concerns

- **Routes:** URL mapping only
- **Controllers:** Business logic & request handling
- **Models:** Data structure & database interaction
- **Services:** Reusable logic (emails, notifications)
- **Validations:** Input schema validation

## Database Strategy

### ER Relationships

- 1:N (One-to-Many): Users have many orders
- N:N (Many-to-Many): Orders have many deliveries (through junction table)
- Self-referential: Employees have managers (parent-child)

See [[Schema-Overview]] for complete ER diagram.

### Transactions

Critical operations use database transactions:
- Create order + create delivery
- Update payment status + create receipt

Transactions rollback if any step fails.

## Error Handling

```
Validation Error (400)
├── Invalid input format
├── Missing required fields
└── Schema validation failed

Authentication Error (401)
├── Missing token
├── Invalid token
└── Expired token

Authorization Error (403)
├── User lacks permission
└── Insufficient privileges

Resource Not Found (404)
├── Order doesn't exist
└── User doesn't exist

Conflict Error (409)
├── Duplicate order code
└── Resource already exists

Server Error (500)
├── Database error
├── Unexpected exception
└── Service unavailable
```

See [[Error-Codes]] for complete list.

## Performance Considerations

1. **Database Indexing** — Indexes on frequently queried columns
2. **Query Optimization** — Use JOIN, GROUP BY efficiently
3. **Connection Pooling** — Reuse DB connections
4. **Caching** — Redis for frequently accessed data
5. **Pagination** — Limit results for large datasets

---

Next: [[Request-Response-Flow|Detailed Request Flow]] or [[Middleware-Chain|Middleware Configuration]]
