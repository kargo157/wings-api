# API Overview

## Base URL

```
http://localhost:3000
```

## Version

```
1.3.0
```

## Introduction

A comprehensive REST API for managing poultry logistics operations including
users, vehicles, poultry farms, hen types, shops, orders, and deliveries.

## Features
- Complete CRUD operations for all entities
- Soft deletes for critical entities
- Eager loading with associations
- Validation and error handling


## Available Endpoints

| Category | Description |
|----------|-------------|
| [Users](./endpoints-users.md) | User management operations |
| [Vehicles](./endpoints-vehicles.md) | Fleet management operations |
| [Poultry Farms](./endpoints-poultry-farms.md) | Poultry farm management |
| [Hen Types](./endpoints-hen-types.md) | Hen breed catalog management |
| [Shops](./endpoints-shops.md) | Shop/customer management |
| [Orders](./endpoints-orders.md) | Order management with line items and delivery data |
| [Deliveries](./endpoints-deliveries.md) | Delivery tracking and management |
| [Poultry Orders](./endpoints-poultry-orders.md) | Poultry farm order management with pricing and bird tracking |
| [Poultry Stats](./endpoints-poultry-stats.md) | Dashboard KPIs for global poultry operations |
| [Collections](./endpoints-collections.md) | Payment collection tracking per shop order |
| [Rates](./endpoints-rates.md) | No description |

## Authentication

See [[Authentication]] for more information on API authentication mechanisms.

## Error Handling

See [[Error-Codes]] for a complete list of error responses.

---

*Last generated: 2026-04-18T10:16:27.663Z*
