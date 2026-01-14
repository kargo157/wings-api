# AWS Aurora RDS PostgreSQL Setup Guide

## 🎯 Overview

This application now connects **exclusively** to AWS Aurora PostgreSQL RDS. All local database dependencies have been removed.

---

## 🚀 Quick Start

### 1. Prerequisites

- AWS Account with Aurora PostgreSQL RDS instance
- Database credentials (provided separately)
- Node.js and npm installed locally

### 2. Configure Environment

Copy `.env.example` to `.env` and update with your RDS credentials:

```bash
cp .env.example .env
```

Update the following values in `.env`:

```env
# Replace with your actual RDS endpoint
DB_HOST=your-aurora-cluster.cluster-xxxxx.region.rds.amazonaws.com
DB_PORT=5432
DB_NAME=wings_production
DB_USER=postgres
DB_PASSWORD=your_actual_password

# SSL is required for RDS
DB_SSL=true
DB_SSL_REJECT_UNAUTHORIZED=false
```

### 3. Download RDS SSL Certificate

```bash
npm run rds:download-cert
```

This downloads the AWS RDS CA certificate bundle required for SSL connections.

### 4. Test RDS Connection

```bash
npm run rds:test
```

You should see:
```
✓ AWS Aurora PostgreSQL connection established
  Database: wings_production
  Host: your-aurora-cluster...
  Port: 5432
  Pool Max: 20
  SSL: Enabled
```

### 5. Run Migrations

```bash
npm run db:migrate
```

This creates all database tables in your RDS instance.

### 6. Seed Database (Optional)

```bash
npm run db:seed
```

This populates the database with demo data.

### 7. Start Application

```bash
npm run dev
```

Your application will connect to AWS Aurora RDS!

---

## 📊 Database Configuration

### Connection Pooling

Optimized for production workloads:

- **Max connections**: 20
- **Min connections**: 5
- **Acquire timeout**: 60 seconds
- **Idle timeout**: 10 seconds

### SSL/TLS

All connections use SSL/TLS encryption with AWS RDS CA certificate.

### Read Replicas (Optional)

If you have a read replica configured:

```env
DB_READ_HOST=your-aurora-cluster.cluster-ro-xxxxx.region.rds.amazonaws.com
```

Read operations will automatically use the replica.

---

## 🔧 Available Commands

### Database Operations

```bash
# Run migrations
npm run db:migrate

# Check migration status
npm run db:migrate:status

# Rollback last migration
npm run db:migrate:undo

# Rollback all migrations
npm run db:migrate:undo:all

# Create new migration
npm run migration:create -- migration-name
```

### Seeders

```bash
# Run all seeders
npm run db:seed

# Rollback seeders
npm run db:seed:undo:all

# Create new seeder
npm run seed:create -- seeder-name
```

### RDS Utilities

```bash
# Download SSL certificate
npm run rds:download-cert

# Test RDS connection
npm run rds:test
```

### Application

```bash
# Start server (production)
npm start

# Start with auto-reload (development)
npm run dev
```

---

## 🔐 Security Best Practices

### 1. Environment Variables

✅ **DO:**
- Store credentials in `.env`
- Use AWS Secrets Manager for production
- Rotate passwords regularly

❌ **DON'T:**
- Commit `.env` to version control
- Share credentials in plaintext
- Use weak passwords

### 2. Network Security

✅ **Required:**
- VPC Security Groups allowing port 5432
- SSL/TLS encryption enabled
- IP whitelisting (if applicable)

### 3. Database Security

✅ **Recommended:**
- IAM database authentication
- Encryption at rest
- Automated backups
- VPC endpoint for private access

---

## 🐛 Troubleshooting

### Connection Refused

**Error**: `ECONNREFUSED` or `EHOSTUNREACH`

**Solutions**:
1. Check security group allows inbound on port 5432
2. Verify DB_HOST is correct
3. Ensure database is publicly accessible (or you're in VPC)
4. Check AWS credentials and region

### Authentication Failed

**Error**: `password authentication failed`

**Solutions**:
1. Verify DB_USER and DB_PASSWORD
2. Check database exists
3. Ensure user has necessary permissions

### SSL Connection Failed

**Error**: SSL-related errors

**Solutions**:
1. Run `npm run rds:download-cert`
2. Ensure `DB_SSL=true` in `.env`
3. Check certificate path in config

### Slow Queries

**Solutions**:
1. Enable query logging: `DB_LOGGING=true`
2. Check CloudWatch metrics
3. Add database indexes
4. Optimize queries

---

## 📈 Performance Monitoring

### CloudWatch Metrics

Monitor these key metrics:
- DatabaseConnections
- CPUUtilization
- FreeableMemory
- ReadLatency / WriteLatency
- NetworkThroughput

### Query Performance

Enable logging in development:

```env
DB_LOGGING=true
```

Slow queries (>1s) are automatically logged with warnings.

---

## 🔄 Migration from Local DB

All local database files have been removed:
- ❌ `database.sqlite` - Deleted
- ❌ `config/database.aurora.js` - Merged into main config
- ❌ `seeders/seedData.js` - Replaced with Sequelize CLI seeders
- ❌ `scripts/clearDatabase.js` - Removed

Use Sequelize CLI for all database operations.

---

## 📝 Environment Variables Reference

### Required

```env
DB_HOST              # RDS cluster endpoint
DB_PORT              # 5432 (default)
DB_NAME              # Database name
DB_USER              # Database username
DB_PASSWORD          # Database password
DB_SSL               # true (required for RDS)
```

### Optional

```env
DB_READ_HOST         # Read replica endpoint
DB_SSL_REJECT_UNAUTHORIZED  # false (for self-signed certs)
DB_POOL_MAX          # Max pool connections (default: 20)
DB_POOL_MIN          # Min pool connections (default: 5)
DB_LOGGING           # Enable query logging (default: false)
DB_TIMEZONE          # Timezone (default: +05:30)
AURORA_SERVERLESS    # true for Aurora Serverless
```

---

## 📞 Support

For RDS connection issues:
1. Check AWS Console → RDS
2. Verify security groups
3. Test connectivity from your IP
4. Review CloudWatch logs

For application issues:
1. Check application logs
2. Enable DB_LOGGING
3. Review Swagger docs at `/api-docs`

---

## ✅ Checklist

Before going to production:

- [ ] RDS instance created and accessible
- [ ] Security groups configured
- [ ] SSL certificate downloaded
- [ ] Connection tested successfully
- [ ] Migrations applied
- [ ] Environment variables set
- [ ] Backup strategy in place
- [ ] Monitoring configured
- [ ] IAM authentication enabled (recommended)
- [ ] Encryption at rest enabled

---

**Status**: ✅ Ready for AWS Aurora RDS  
**Date**: January 12, 2026  
**Database**: PostgreSQL 15+ (Aurora)
