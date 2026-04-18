# Documentation Index

## Quick Links

| Section | Purpose |
|---------|---------|
| [01-Getting-Started](01-Getting-Started/) | Prerequisites, local setup, running the server |
| [02-API-Documentation](02-API-Documentation/) | API endpoints, authentication, error codes |
| [03-Architecture](03-Architecture/) | System design, request flow, middleware chain |
| [04-Database](04-Database/) | Schema, models, migrations, relationships |
| [05-Backend-Development](05-Backend-Development/) | Express structure, controllers, middleware, validation |
| [06-Development-Guide](06-Development-Guide/) | Coding standards, git workflow, debugging |
| [07-Project-Info](07-Project-Info/) | Tech stack, team, changelog, glossary |

## Project Overview

**WINGS** is a poultry logistics management system with a Node.js + Express.js backend.

### Architecture at a Glance

```
Client (React Frontend)
  ↓
  ↓ HTTP/JSON
  ↓
Express API Gateway
  ├── Route Handlers (Express Routes)
  ├── Middleware (Auth, Validation, Error Handling)
  └── Business Logic (Controllers)
      ↓
  Data Access Layer (Sequelize Models)
  ├── Sequelize ORM
  ├── Model Definitions
  └── Query Builders
      ↓
PostgreSQL Database
  ├── Tables (Users, Orders, Deliveries, etc.)
  ├── Relationships (Foreign Keys)
  └── Constraints (Unique, Not Null, etc.)
```

## Technology Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| **Runtime** | Node.js | 18+ |
| **Framework** | Express.js | 4.x |
| **ORM** | Sequelize | 6.x |
| **Database** | PostgreSQL | 12+ |
| **Validation** | Joi | 17.x |
| **API Spec** | OpenAPI | 3.0 |
| **Logging** | Winston/Morgan | Latest |

## API Endpoints Overview

The API is organized into 12 main categories:

1. **Users** — User management (admins, managers, drivers)
2. **Vehicles** — Fleet vehicle management
3. **Poultry Farms** — Farm/supplier management
4. **Hen Types** — Poultry type classifications
5. **Shops** — Customer shop management
6. **Orders** — Shop purchase orders
7. **Poultry Orders** — Farm supply orders
8. **Deliveries** — Delivery tracking
9. **Poultry Stats** — Statistics & reporting
10. **Collections** — Payment collections
11. **Rates** — Pricing by hen type
12. **Delivery Routes** — Delivery route management

See [API Overview](02-API-Documentation/API-Overview.md) for complete endpoint list.

## Development Workflow

1. **Setup** → [Local Setup Guide](01-Getting-Started/Local-Setup.md)
2. **Learn** → [Architecture Overview](03-Architecture/System-Design.md)
3. **Code** → [Coding Standards](06-Development-Guide/Coding-Standards.md)
4. **Test** → API Endpoints with cURL or REST client
5. **Debug** → [Debugging Guide](06-Development-Guide/Debugging.md)
6. **Commit** → [Git Workflow](06-Development-Guide/Git-Workflow.md)

## Common Tasks

### Add a New API Endpoint

1. Create route in `routes/`
2. Create controller method in `controllers/`
3. Add validation schema in `validations/`
4. Update `openapi.yaml`
5. Regenerate API docs: `npm run generate:docs`

### Fix a Database Issue

1. Check [Database Schema](04-Database/Schema-Overview.md)
2. Review [Sequelize Models](04-Database/Models.md)
3. Run migrations if needed: `npm run db:migrate`

### Debug an API Call

1. Check request in browser DevTools or Postman
2. Review route handler in `routes/`
3. Check controller logic in `controllers/`
4. Review Sequelize query in `models/`
5. Check PostgreSQL directly if needed

## Resources

- **API Reference** — [Full API Documentation](02-API-Documentation/API-Overview.md)
- **Database Schema** — [Schema Diagram](graphs/database-schema.svg)
- **Data Flow** — [Data Flow Diagram](graphs/data-flow.svg)
- **Troubleshooting** — [Common Issues](06-Development-Guide/Troubleshooting.md)

## Glossary

- **Controller** — Handles HTTP requests and business logic
- **Model** — Defines database table structure and relationships
- **Route** — Maps HTTP methods/paths to controller methods
- **Middleware** — Intercepts requests for auth, validation, logging
- **Schema** — Joi validation schema for input validation

---

*Generated: $(date)*
