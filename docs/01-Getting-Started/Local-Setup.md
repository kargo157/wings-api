# Local Development Setup

## Prerequisites

### System Requirements

- **Node.js:** 18.0.0 or higher (check with `node --version`)
- **npm:** 9.0.0 or higher (check with `npm --version`)
- **PostgreSQL:** 12 or higher (check with `psql --version`)
- **Git:** 2.0 or higher

### Install Prerequisites

#### macOS (using Homebrew)

```bash
brew install node postgresql git
```

#### Windows

1. Download and install [Node.js LTS](https://nodejs.org/)
2. Download and install [PostgreSQL](https://www.postgresql.org/download/windows/)
3. Download and install [Git for Windows](https://git-scm.com/download/win)

#### Linux (Ubuntu/Debian)

```bash
sudo apt update
sudo apt install nodejs npm postgresql git
```

## Clone the Repository

```bash
git clone https://github.com/your-org/wings-api.git
cd wings-api
```

## Install Dependencies

```bash
npm install
```

This will install all required packages listed in `package.json`.

## Database Setup

### 1. Create Database

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE wings_dev;

# Exit psql
\q
```

### 2. Configure Environment

```bash
# Copy environment template
cp .env.example .env
```

### 3. Update .env File

Edit `.env` with your configuration:

```bash
# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=wings_dev
DB_USER=postgres
DB_PASSWORD=your_password
DB_DIALECT=postgres

# Server
NODE_ENV=development
PORT=3000

# API
API_BASE_URL=http://localhost:3000/api
```

### 4. Run Migrations

```bash
npm run db:migrate
```

This sets up all database tables and relationships.

### 5. Seed Initial Data (Optional)

```bash
npm run db:seed
```

## Start the Development Server

```bash
npm run dev
```

You should see output like:

```
Server running on http://localhost:3000
✅ Database connected successfully
```

## Verify Installation

### Test API Endpoint

```bash
curl http://localhost:3000/api/users
```

You should get a JSON response with the user list.

### Access OpenAPI Spec

```
http://localhost:3000/api-docs
```

This shows the interactive API documentation.

## Common Issues

| Issue | Solution |
|-------|----------|
| `Database connection failed` | Check PostgreSQL is running: `sudo service postgresql status` |
| `Port 3000 already in use` | Change `PORT` in `.env` or kill existing process |
| `Module not found` | Run `npm install` again |
| `Migrations failed` | Check DB name and credentials in `.env` |

## Next Steps

- Review [System Architecture](../03-Architecture/System-Design.md)
- Read [Coding Standards](../06-Development-Guide/Coding-Standards.md)
- Explore [API Endpoints](../02-API-Documentation/API-Overview.md)

---

**Need help?** See [[Troubleshooting]] or ask the team.
