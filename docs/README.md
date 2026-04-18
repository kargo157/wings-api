# WINGS API Documentation

Welcome to the WINGS Poultry Logistics System backend API documentation.

## Quick Navigation

- **[Getting Started](01-Getting-Started/Local-Setup.md)** — Setup your development environment and run the API locally
- **[API Documentation](02-API-Documentation/API-Overview.md)** — Explore all REST API endpoints and their specifications
- **[System Architecture](03-Architecture/System-Design.md)** — Understand the backend system design and architecture
- **[Database](04-Database/Schema-Overview.md)** — Explore database schema, models, and relationships
- **[Development Guide](06-Development-Guide/Coding-Standards.md)** — Coding standards, debugging tips, and best practices

## Available Visualizations

Explore the system architecture through visual diagrams:

- 📊 [API Endpoints Graph](graphs/api-endpoints.svg) — REST endpoint dependency visualization
- 🔗 [Code Dependencies](graphs/code-dependencies.svg) — Controller and service dependencies
- 📈 [Data Flow Diagram](graphs/data-flow.svg) — How data flows through the system
- 🗂️ [Database Schema](graphs/database-schema.svg) — Entity Relationship Diagram (ERD)

## Tech Stack

- **Runtime:** Node.js 18+
- **Framework:** Express.js 4.x
- **Database:** PostgreSQL with Sequelize ORM
- **API Spec:** OpenAPI 3.0
- **Validation:** Joi
- **Logging:** Winston / Morgan

## Project Structure

```
wings-api/
├── routes/                 # Express route handlers
├── controllers/            # Business logic & request handlers
├── models/                 # Sequelize ORM models
├── middlewares/            # Express middlewares (auth, validation, error handling)
├── config/                 # Database & configuration files
├── services/               # Reusable service functions
├── validations/            # Joi validation schemas
├── migrations/             # Database migration files
├── docs/                   # Documentation (this folder)
└── openapi.yaml            # OpenAPI specification
```

## Getting Help

- Check the [Troubleshooting Guide](06-Development-Guide/Troubleshooting.md) for common issues
- Review [Error Codes](02-API-Documentation/Error-Codes.md) for API error responses
- See [Git Workflow](06-Development-Guide/Git-Workflow.md) for contribution guidelines

---

**Last Updated:** $(date)
