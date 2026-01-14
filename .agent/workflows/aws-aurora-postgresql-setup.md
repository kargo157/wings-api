---
description: AWS Aurora PostgreSQL with Sequelize - Complete Setup Guide
---

# AWS Aurora PostgreSQL Integration with Sequelize ORM
**Complete End-to-End Implementation Guide**

---

## 📋 Table of Contents
1. [Environment Setup](#1-environment-setup)
2. [AWS Aurora PostgreSQL Configuration](#2-aws-aurora-postgresql-configuration)
3. [Sequelize Configuration](#3-sequelize-configuration)
4. [Models](#4-models)
5. [Migrations](#5-migrations)
6. [Seeders](#6-seeders)
7. [CRUD Integration](#7-crud-integration)
8. [Production Best Practices](#8-production-best-practices)

---

## 1. Environment Setup

### 1.1 Required NPM Packages

**Install PostgreSQL and AWS SDK packages:**
```bash
npm install pg pg-hstore
npm install sequelize-cli --save-dev
npm install aws-sdk
npm install dotenv
```

**Updated package.json dependencies:**
```json
{
  "dependencies": {
    "sequelize": "^6.35.0",
    "pg": "^8.11.3",
    "pg-hstore": "^2.3.4",
    "dotenv": "^16.3.1",
    "aws-sdk": "^2.1500.0"
  },
  "devDependencies": {
    "sequelize-cli": "^6.6.2"
  }
}
```

### 1.2 Project Folder Structure

```
wings-api/
├── config/
│   ├── database.js           # Sequelize connection config
│   ├── config.json           # Sequelize CLI config
│   └── aws.js                # AWS SDK configuration
├── migrations/               # Database migrations
│   ├── 20250112000001-create-users.js
│   ├── 20250112000002-create-vehicles.js
│   └── ...
├── seeders/                  # Database seeders
│   ├── 20250112000001-demo-users.js
│   └── seedData.js
├── models/                   # Sequelize models
│   ├── index.js
│   ├── User.js
│   └── ...
├── controllers/              # API controllers
├── routes/                   # API routes
├── middleware/
│   ├── errorHandler.js
│   └── logger.js
├── utils/
│   ├── database.js          # DB utilities
│   └── logger.js            # Winston logger
├── .env                     # Environment variables
├── .env.example
├── .sequelizerc             # Sequelize CLI config
└── server.js
```

### 1.3 Environment Variables Configuration

**Update `.env` file:**
```env
# Server Configuration
NODE_ENV=production
PORT=3000

# AWS Aurora PostgreSQL Configuration
DB_DIALECT=postgres
DB_HOST=wings-aurora-cluster.cluster-xyz.us-east-1.rds.amazonaws.com
DB_PORT=5432
DB_NAME=wings_production
DB_USER=postgres
DB_PASSWORD=your_secure_password_here

# Connection Pool Settings
DB_POOL_MAX=20
DB_POOL_MIN=5
DB_POOL_ACQUIRE=60000
DB_POOL_IDLE=10000

# SSL Configuration
DB_SSL=true
DB_SSL_REJECT_UNAUTHORIZED=false

# Database Options
DB_LOGGING=false
DB_FORCE_SYNC=false

# AWS Configuration
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key

# Aurora Serverless (if using)
AURORA_SERVERLESS=false
AURORA_MIN_CAPACITY=2
AURORA_MAX_CAPACITY=16

# Read Replica (optional)
DB_READ_HOST=wings-aurora-cluster.cluster-ro-xyz.us-east-1.rds.amazonaws.com
```

**Update `.env.example`:**
```env
# Server Configuration
NODE_ENV=development
PORT=3000

# Database Configuration
DB_DIALECT=postgres
DB_HOST=your-aurora-endpoint.rds.amazonaws.com
DB_PORT=5432
DB_NAME=wings_database
DB_USER=postgres
DB_PASSWORD=

# Connection Pool
DB_POOL_MAX=20
DB_POOL_MIN=5
DB_POOL_ACQUIRE=60000
DB_POOL_IDLE=10000

# SSL
DB_SSL=true
DB_SSL_REJECT_UNAUTHORIZED=false

# AWS
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
```

---

## 2. AWS Aurora PostgreSQL Configuration

### 2.1 Create Aurora PostgreSQL Cluster

**Step 1: Using AWS Console**

1. Navigate to RDS Console
2. Click "Create database"
3. Choose:
   - Engine: Amazon Aurora
   - Edition: Aurora (PostgreSQL Compatible)
   - Version: PostgreSQL 15.x compatible
   - Template: Production (or Dev/Test for staging)

4. Settings:
   - DB cluster identifier: `wings-aurora-cluster`
   - Master username: `postgres`
   - Master password: (secure password)

5. DB instance size:
   - Burstable classes: db.t4g.medium (dev/test)
   - Memory optimized: db.r6g.large (production)

6. Availability & durability:
   - Multi-AZ: Yes (production)
   - Read replicas: 1-2 (recommended)

**Step 2: Using AWS CLI**

```bash
# Create Aurora PostgreSQL cluster
aws rds create-db-cluster \
  --db-cluster-identifier wings-aurora-cluster \
  --engine aurora-postgresql \
  --engine-version 15.4 \
  --master-username postgres \
  --master-user-password YourSecurePassword123! \
  --database-name wings_production \
  --vpc-security-group-ids sg-xxxxxxxxx \
  --db-subnet-group-name your-subnet-group \
  --backup-retention-period 7 \
  --preferred-backup-window "03:00-04:00" \
  --preferred-maintenance-window "sun:04:00-sun:05:00"

# Create primary instance
aws rds create-db-instance \
  --db-instance-identifier wings-aurora-instance-1 \
  --db-instance-class db.r6g.large \
  --engine aurora-postgresql \
  --db-cluster-identifier wings-aurora-cluster \
  --publicly-accessible

# Create read replica (optional)
aws rds create-db-instance \
  --db-instance-identifier wings-aurora-instance-2 \
  --db-instance-class db.r6g.large \
  --engine aurora-postgresql \
  --db-cluster-identifier wings-aurora-cluster \
  --publicly-accessible false
```

### 2.2 Security Groups and Networking Setup

**Create Security Group for RDS:**

```bash
# Create security group
aws ec2 create-security-group \
  --group-name wings-rds-sg \
  --description "Security group for Wings Aurora PostgreSQL" \
  --vpc-id vpc-xxxxxxxxx

# Add inbound rule for PostgreSQL (from application servers)
aws ec2 authorize-security-group-ingress \
  --group-id sg-xxxxxxxxx \
  --protocol tcp \
  --port 5432 \
  --source-group sg-app-server-sg

# Add inbound rule for development (from your IP - TEMPORARY)
aws ec2 authorize-security-group-ingress \
  --group-id sg-xxxxxxxxx \
  --protocol tcp \
  --port 5432 \
  --cidr YOUR_IP/32
```

**Security Group Rules (Console):**
```
Inbound Rules:
- Type: PostgreSQL
  Protocol: TCP
  Port: 5432
  Source: Application Security Group (sg-app-xxxx)
  
- Type: PostgreSQL  
  Protocol: TCP
  Port: 5432
  Source: Bastion Host Security Group (sg-bastion-xxxx)

Outbound Rules:
- All traffic (default)
```

### 2.3 IAM Roles and Access Policies

**Create IAM Policy for RDS Access:**

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "rds:DescribeDBClusters",
        "rds:DescribeDBInstances",
        "rds:ListTagsForResource"
      ],
      "Resource": [
        "arn:aws:rds:us-east-1:YOUR_ACCOUNT_ID:cluster:wings-aurora-cluster",
        "arn:aws:rds:us-east-1:YOUR_ACCOUNT_ID:db:wings-aurora-instance-*"
      ]
    },
    {
      "Effect": "Allow",
      "Action": [
        "cloudwatch:PutMetricData",
        "cloudwatch:GetMetricData",
        "cloudwatch:GetMetricStatistics"
      ],
      "Resource": "*"
    },
    {
      "Effect": "Allow",
      "Action": [
        "logs:CreateLogGroup",
        "logs:CreateLogStream",
        "logs:PutLogEvents"
      ],
      "Resource": "arn:aws:logs:*:*:*"
    }
  ]
}
```

**Create IAM Role for EC2/ECS:**

```bash
# Create IAM role
aws iam create-role \
  --role-name WingsAppRDSRole \
  --assume-role-policy-document file://trust-policy.json

# Attach policy
aws iam attach-role-policy \
  --role-name WingsAppRDSRole \
  --policy-arn arn:aws:iam::YOUR_ACCOUNT_ID:policy/WingsRDSAccessPolicy
```

**trust-policy.json:**
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Service": "ec2.amazonaws.com"
      },
      "Action": "sts:AssumeRole"
    }
  ]
}
```

### 2.4 Connection Settings (VPC, Public/Private Access)

**Recommended Setup:**

**Production:**
- VPC: Private subnets (no public access)
- Access: Through bastion host or VPN
- Multi-AZ: Enabled
- Encryption: Enabled (at rest and in transit)

**Development/Staging:**
- VPC: Public subnet (temporary)
- Access: Direct connection with IP whitelisting
- Multi-AZ: Optional
- Encryption: Enabled

**Connection String Format:**
```
postgresql://username:password@endpoint:5432/database_name?ssl=true
```

**Endpoint Types:**
- **Cluster Endpoint** (Write): `wings-aurora-cluster.cluster-xyz.us-east-1.rds.amazonaws.com`
- **Reader Endpoint** (Read): `wings-aurora-cluster.cluster-ro-xyz.us-east-1.rds.amazonaws.com`
- **Instance Endpoints**: `wings-aurora-instance-1.xyz.us-east-1.rds.amazonaws.com`

---

## 3. Sequelize Configuration

### 3.1 Sequelize Initialization

**Create `.sequelizerc` in project root:**
```javascript
const path = require('path');

module.exports = {
  'config': path.resolve('config', 'config.json'),
  'models-path': path.resolve('models'),
  'seeders-path': path.resolve('seeders'),
  'migrations-path': path.resolve('migrations')
};
```

**Initialize Sequelize CLI:**
```bash
npx sequelize-cli init
```

### 3.2 Database Connection Setup

**Update `config/database.js`:**
```javascript
const { Sequelize } = require('sequelize');
require('dotenv').config();
const fs = require('fs');
const path = require('path');

// SSL Configuration for AWS RDS
const getSSLConfig = () => {
  if (process.env.DB_SSL !== 'true') {
    return false;
  }

  // For AWS RDS, you can download the RDS CA certificate
  const ca = process.env.DB_SSL_CA_PATH
    ? fs.readFileSync(path.resolve(process.env.DB_SSL_CA_PATH))
    : undefined;

  return {
    require: true,
    rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED === 'true',
    ca: ca
  };
};

// Connection Pool Configuration
const poolConfig = {
  max: parseInt(process.env.DB_POOL_MAX) || 20,
  min: parseInt(process.env.DB_POOL_MIN) || 5,
  acquire: parseInt(process.env.DB_POOL_ACQUIRE) || 60000,
  idle: parseInt(process.env.DB_POOL_IDLE) || 10000,
  evict: 10000 // Check for idle connections to evict every 10 seconds
};

// Read Replica Configuration (optional)
const replication = process.env.DB_READ_HOST ? {
  read: [
    {
      host: process.env.DB_READ_HOST,
      username: process.env.DB_USER,
      password: process.env.DB_PASSWORD
    }
  ],
  write: {
    host: process.env.DB_HOST,
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD
  }
} : undefined;

// Sequelize Instance
const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT || 5432,
    dialect: process.env.DB_DIALECT || 'postgres',
    
    // Use replication if configured, otherwise use single host
    replication: replication,
    
    // Connection pool
    pool: poolConfig,
    
    // SSL Configuration
    dialectOptions: {
      ssl: getSSLConfig(),
      // Connection timeout
      connectTimeout: 60000,
      // Statement timeout (60 seconds)
      statement_timeout: 60000,
      // Idle session timeout
      idle_in_transaction_session_timeout: 60000
    },
    
    // Logging
    logging: process.env.DB_LOGGING === 'true' ? console.log : false,
    
    // Benchmarking
    benchmark: process.env.NODE_ENV === 'development',
    
    // Timezone
    timezone: '+05:30', // IST for India
    
    // Define options
    define: {
      timestamps: true,
      underscored: false,
      freezeTableName: false,
      paranoid: false, // Set globally, can override in models
      charset: 'utf8',
      collate: 'utf8_general_ci'
    },
    
    // Query options
    query: {
      raw: false
    },
    
    // Retry options
    retry: {
      max: 3,
      match: [
        /SequelizeConnectionError/,
        /SequelizeConnectionRefusedError/,
        /SequelizeHostNotFoundError/,
        /SequelizeHostNotReachableError/,
        /SequelizeInvalidConnectionError/,
        /SequelizeConnectionTimedOutError/,
        /TimeoutError/
      ]
    }
  }
);

// Test connection
sequelize.authenticate()
  .then(() => {
    console.log('✓ Database connection established successfully');
  })
  .catch(err => {
    console.error('✗ Unable to connect to database:', err);
  });

module.exports = sequelize;
```

### 3.3 Sequelize CLI Configuration

**Update `config/config.json` for Sequelize CLI:**
```json
{
  "development": {
    "username": "postgres",
    "password": "your_password",
    "database": "wings_development",
    "host": "localhost",
    "port": 5432,
    "dialect": "postgres",
    "dialectOptions": {
      "ssl": false
    }
  },
  "test": {
    "username": "postgres",
    "password": "your_password",
    "database": "wings_test",
    "host": "localhost",
    "port": 5432,
    "dialect": "postgres",
    "dialectOptions": {
      "ssl": false
    }
  },
  "production": {
    "username": "postgres",
    "password": "your_password",
    "database": "wings_production",
    "host": "wings-aurora-cluster.cluster-xyz.us-east-1.rds.amazonaws.com",
    "port": 5432,
    "dialect": "postgres",
    "dialectOptions": {
      "ssl": {
        "require": true,
        "rejectUnauthorized": false
      }
    },
    "pool": {
      "max": 20,
      "min": 5,
      "acquire": 60000,
      "idle": 10000
    }
  }
}
```

### 3.4 Download AWS RDS CA Certificate (Optional but Recommended)

```bash
# Download RDS CA certificate bundle
curl -o config/rds-ca-bundle.pem https://truststore.pki.rds.amazonaws.com/global/global-bundle.pem

# Update .env
echo "DB_SSL_CA_PATH=config/rds-ca-bundle.pem" >> .env
```

---

## 4. Models

### 4.1 Creating Sequelize Models

**Models are already created. Update for PostgreSQL-specific features:**

**Example: Enhanced User Model with PostgreSQL features:**
```javascript
// models/User.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const User = sequelize.define('User', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  username: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true,
    validate: {
      notEmpty: true,
      len: [3, 50]
    }
  },
  firstName: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  lastName: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  fullName: {
    type: DataTypes.VIRTUAL,
    get() {
      return `${this.firstName} ${this.lastName}`;
    }
  },
  email: {
    type: DataTypes.STRING(255),
    allowNull: false,
    unique: true,
    validate: {
      isEmail: true
    }
  },
  phone: {
    type: DataTypes.STRING(20),
    allowNull: true
  },
  role: {
    type: DataTypes.ENUM('admin', 'driver', 'manager', 'user'),
    allowNull: false,
    defaultValue: 'user'
  },
  status: {
    type: DataTypes.ENUM('active', 'inactive', 'suspended'),
    allowNull: false,
    defaultValue: 'active'
  },
  lastLoginAt: {
    type: DataTypes.DATE,
    allowNull: true
  },
  metadata: {
    type: DataTypes.JSONB, // PostgreSQL JSONB type
    allowNull: true,
    defaultValue: {}
  }
}, {
  tableName: 'users',
  timestamps: true,
  paranoid: true, // Soft delete
  indexes: [
    {
      unique: true,
      fields: ['email']
    },
    {
      unique: true,
      fields: ['username']
    },
    {
      fields: ['status']
    },
    {
      fields: ['role']
    },
    {
      using: 'GIN',
      fields: ['metadata'] // GIN index for JSONB
    }
  ]
});

module.exports = User;
```

### 4.2 Defining Relationships (Associations)

**Already defined in `models/index.js`. Here's the pattern:**

```javascript
// One-to-Many
Shop.hasMany(ShopOrder, {
  foreignKey: 'shopId',
  as: 'orders'
});
ShopOrder.belongsTo(Shop, {
  foreignKey: 'shopId',
  as: 'shop'
});

// Many-to-Many (example)
User.belongsToMany(Role, {
  through: 'UserRoles',
  foreignKey: 'userId',
  otherKey: 'roleId'
});
```

### 4.3 Validation Rules and Constraints

**Built-in validators:**
```javascript
email: {
  type: DataTypes.STRING,
  validate: {
    isEmail: true,
    notEmpty: true,
    len: [5, 255]
  }
}

price: {
  type: DataTypes.DECIMAL(10, 2),
  validate: {
    min: 0,
    max: 999999.99,
    isDecimal: true
  }
}

// Custom validators
username: {
  type: DataTypes.STRING,
  validate: {
    isAlphanumeric: true,
    customValidator(value) {
      if (value.includes('admin') && this.role !== 'admin') {
        throw new Error('Only admins can have "admin" in username');
      }
    }
  }
}
```

### 4.4 Indexes and Best Practices

**Index strategies:**

1. **Primary Keys**: Automatically indexed
2. **Foreign Keys**: Index for join performance
3. **Unique Constraints**: Automatically indexed
4. **Composite Indexes**: For multi-column queries
5. **Partial Indexes**: PostgreSQL-specific for conditional indexing

```javascript
indexes: [
  // Simple index
  {
    fields: ['email']
  },
  // Unique index
  {
    unique: true,
    fields: ['username']
  },
  // Composite index
  {
    fields: ['shopId', 'orderDate']
  },
  // Partial index (PostgreSQL)
  {
    fields: ['status'],
    where: {
      status: 'active'
    }
  },
  // GIN index for JSONB
  {
    using: 'GIN',
    fields: ['metadata']
  },
  // Full-text search index
  {
    type: 'FULLTEXT',
    fields: ['name', 'description']
  }
]
```

---

## 5. Migrations

### 5.1 Setting Up Sequelize CLI

Already initialized. Add npm scripts to `package.json`:

```json
{
  "scripts": {
    "migrate": "sequelize-cli db:migrate",
    "migrate:undo": "sequelize-cli db:migrate:undo",
    "migrate:undo:all": "sequelize-cli db:migrate:undo:all",
    "migrate:status": "sequelize-cli db:migrate:status",
    "migration:create": "sequelize-cli migration:generate --name",
    "seed": "sequelize-cli db:seed:all",
    "seed:undo": "sequelize-cli db:seed:undo",
    "seed:undo:all": "sequelize-cli db:seed:undo:all"
  }
}
```

### 5.2 Creating Migrations

**Generate migration:**
```bash
# Create a new migration
npx sequelize-cli migration:generate --name create-users-table

# Or use npm script
npm run migration:create -- add-metadata-to-users
```

**Example Migration: Create Users Table**

```javascript
// migrations/20250112000001-create-users.js
'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('users', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false
      },
      username: {
        type: Sequelize.STRING(50),
        allowNull: false,
        unique: true
      },
      firstName: {
        type: Sequelize.STRING(100),
        allowNull: false
      },
      lastName: {
        type: Sequelize.STRING(100),
        allowNull: false
      },
      email: {
        type: Sequelize.STRING(255),
        allowNull: false,
        unique: true
      },
      phone: {
        type: Sequelize.STRING(20),
        allowNull: true
      },
      role: {
        type: Sequelize.ENUM('admin', 'driver', 'manager', 'user'),
        allowNull: false,
        defaultValue: 'user'
      },
      status: {
        type: Sequelize.ENUM('active', 'inactive', 'suspended'),
        allowNull: false,
        defaultValue: 'active'
      },
      lastLoginAt: {
        type: Sequelize.DATE,
        allowNull: true
      },
      metadata: {
        type: Sequelize.JSONB,
        allowNull: true,
        defaultValue: {}
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.fn('NOW')
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.fn('NOW')
      },
      deletedAt: {
        type: Sequelize.DATE,
        allowNull: true
      }
    });

    // Add indexes
    await queryInterface.addIndex('users', ['email'], {
      unique: true,
      name: 'users_email_unique'
    });

    await queryInterface.addIndex('users', ['username'], {
      unique: true,
      name: 'users_username_unique'
    });

    await queryInterface.addIndex('users', ['status'], {
      name: 'users_status_idx'
    });

    await queryInterface.addIndex('users', ['role'], {
      name: 'users_role_idx'
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('users');
  }
};
```

### 5.3 Running Migrations

```bash
# Run all pending migrations
npm run migrate

# Run migrations in production
NODE_ENV=production npm run migrate

# Check migration status
npm run migrate:status

# Rollback last migration
npm run migrate:undo

# Rollback all migrations
npm run migrate:undo:all

# Rollback to specific migration
npx sequelize-cli db:migrate:undo:all --to 20250112000001-create-users.js
```

### 5.4 Version Control for Schema Changes

**Migration Best Practices:**

1. **Never modify existing migrations** - Always create new migrations
2. **Use descriptive names** - `add-email-index-to-users`
3. **Test locally first** - Always test migrations in development
4. **Backup before production** - Always backup database before running migrations
5. **Atomic changes** - One logical change per migration
6. **Reversible** - Always implement `down` method

**Example: Adding a column**
```javascript
// migrations/20250112000010-add-avatar-to-users.js
'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('users', 'avatarUrl', {
      type: Sequelize.STRING(500),
      allowNull: true,
      after: 'email' // MySQL specific, remove for PostgreSQL
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('users', 'avatarUrl');
  }
};
```

### 5.5 Rollback Strategies

**Strategy 1: Single Migration Rollback**
```bash
npm run migrate:undo
```

**Strategy 2: Rollback to Specific Migration**
```bash
npx sequelize-cli db:migrate:undo:all --to 20250112000005-migration-name.js
```

**Strategy 3: Emergency Rollback Script**
```javascript
// scripts/emergencyRollback.js
const { sequelize } = require('../models');

async function emergencyRollback() {
  const queryInterface = sequelize.getQueryInterface();
  
  try {
    // Get last migration
    const [migrations] = await sequelize.query(
      `SELECT name FROM "SequelizeMeta" ORDER BY name DESC LIMIT 1`
    );
    
    console.log('Last migration:', migrations[0].name);
    
    // Confirm rollback
    const readline = require('readline').createInterface({
      input: process.stdin,
      output: process.stdout
    });
    
    readline.question('Rollback this migration? (yes/no): ', async (answer) => {
      if (answer.toLowerCase() === 'yes') {
        // Execute rollback
        // ... implement rollback logic
        console.log('Rollback completed');
      }
      readline.close();
      process.exit(0);
    });
    
  } catch (error) {
    console.error('Rollback failed:', error);
    process.exit(1);
  }
}

emergencyRollback();
```

---

## 6. Seeders

### 6.1 Creating Seed Files

**Generate seeder:**
```bash
npx sequelize-cli seed:generate --name demo-users
```

**Example Seeder:**
```javascript
// seeders/20250112000001-demo-users.js
'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert('users', [
      {
        id: '550e8400-e29b-41d4-a716-446655440000',
        username: 'admin',
        firstName: 'System',
        lastName: 'Admin',
        email: 'admin@wings.com',
        role: 'admin',
        status: 'active',
        metadata: JSON.stringify({ isSystemUser: true }),
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: '550e8400-e29b-41d4-a716-446655440001',
        username: 'driver1',
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@wings.com',
        phone: '9876543210',
        role: 'driver',
        status: 'active',
        metadata: JSON.stringify({ licenseNumber: 'DL123456' }),
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ], {});
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('users', null, {});
  }
};
```

### 6.2 Environment-Based Seeding

**Create environment-specific seeders:**

```javascript
// seeders/seedData.js (Updated for PostgreSQL)
require('dotenv').config();
const { sequelize, User, Vehicle, Shop, ShopOrder } = require('../models');

const seedDatabase = async () => {
  try {
    const env = process.env.NODE_ENV || 'development';
    
    console.log(`Seeding database for ${env} environment...`);
    
    // Different data for different environments
    if (env === 'production') {
      console.log('⚠️  Production seeding - minimal data only');
      // Only create essential admin user
      await User.findOrCreate({
        where: { email: 'admin@wings.com' },
        defaults: {
          username: 'admin',
          firstName: 'System',
          lastName: 'Admin',
          email: 'admin@wings.com',
          role: 'admin',
          status: 'active'
        }
      });
    } else if (env === 'development') {
      console.log('Development seeding - full demo data');
      // Force sync in development
      await sequelize.sync({ force: true });
      
      // Create comprehensive demo data
      // ... (your existing seed logic)
    } else if (env === 'test') {
      console.log('Test seeding - minimal test data');
      // Create minimal test data
    }
    
    console.log('✓ Seeding completed successfully');
    await sequelize.close();
    
  } catch (error) {
    console.error('✗ Seeding failed:', error);
    process.exit(1);
  }
};

seedDatabase();
```

**Run seeders:**
```bash
# Seed all
npm run seed

# Seed specific file
npx sequelize-cli db:seed --seed 20250112000001-demo-users.js

# Undo seeding
npm run seed:undo:all

# Environment-specific
NODE_ENV=production npm run seed
```

---

## 7. CRUD Integration

### 7.1 Using Models in Controllers/Services

**Service Layer Pattern (Recommended):**

```javascript
// services/userService.js
const { User } = require('../models');
const { Op } = require('sequelize');

class UserService {
  // Create
  async createUser(userData) {
    try {
      const user = await User.create(userData);
      return user;
    } catch (error) {
      if (error.name === 'SequelizeUniqueConstraintError') {
        throw new Error('User with this email already exists');
      }
      throw error;
    }
  }

  // Read - Get all with pagination
  async getAllUsers(page = 1, limit = 10, filters = {}) {
    const offset = (page - 1) * limit;
    
    const where = {};
    if (filters.status) where.status = filters.status;
    if (filters.role) where.role = filters.role;
    if (filters.search) {
      where[Op.or] = [
        { username: { [Op.iLike]: `%${filters.search}%` } },
        { email: { [Op.iLike]: `%${filters.search}%` } },
        { firstName: { [Op.iLike]: `%${filters.search}%` } },
        { lastName: { [Op.iLike]: `%${filters.search}%` } }
      ];
    }
    
    const { count, rows } = await User.findAndCountAll({
      where,
      limit,
      offset,
      order: [['createdAt', 'DESC']],
      attributes: { exclude: ['deletedAt'] }
    });
    
    return {
      users: rows,
      total: count,
      page,
      totalPages: Math.ceil(count / limit)
    };
  }

  // Read - Get by ID
  async getUserById(id) {
    const user = await User.findByPk(id);
    if (!user) {
      throw new Error('User not found');
    }
    return user;
  }

  // Update
  async updateUser(id, updateData) {
    const user = await this.getUserById(id);
    await user.update(updateData);
    return user;
  }

  // Delete (soft delete)
  async deleteUser(id) {
    const user = await this.getUserById(id);
    await user.destroy(); // Soft delete if paranoid: true
    return { message: 'User deleted successfully' };
  }

  // Hard delete
  async hardDeleteUser(id) {
    const user = await User.findByPk(id, { paranoid: false });
    if (!user) {
      throw new Error('User not found');
    }
    await user.destroy({ force: true });
    return { message: 'User permanently deleted' };
  }

  // Restore soft-deleted user
  async restoreUser(id) {
    const user = await User.findByPk(id, { paranoid: false });
    if (!user || !user.deletedAt) {
      throw new Error('User not found in trash');
    }
    await user.restore();
    return user;
  }
}

module.exports = new UserService();
```

### 7.2 Example APIs (CRUD Operations)

**Controller:**
```javascript
// controllers/userController.js
const userService = require('../services/userService');

class UserController {
  // Create
  async create(req, res, next) {
    try {
      const user = await userService.createUser(req.body);
      res.status(201).json({
        success: true,
        data: user
      });
    } catch (error) {
      next(error);
    }
  }

  // Read - Get all
  async getAll(req, res, next) {
    try {
      const { page = 1, limit = 10, status, role, search } = req.query;
      
      const result = await userService.getAllUsers(
        parseInt(page),
        parseInt(limit),
        { status, role, search }
      );
      
      res.json({
        success: true,
        data: result.users,
        pagination: {
          page: result.page,
          limit: parseInt(limit),
          total: result.total,
          totalPages: result.totalPages
        }
      });
    } catch (error) {
      next(error);
    }
  }

  // Read - Get by ID
  async getById(req, res, next) {
    try {
      const user = await userService.getUserById(req.params.id);
      res.json({
        success: true,
        data: user
      });
    } catch (error) {
      next(error);
    }
  }

  // Update
  async update(req, res, next) {
    try {
      const user = await userService.updateUser(req.params.id, req.body);
      res.json({
        success: true,
        data: user
      });
    } catch (error) {
      next(error);
    }
  }

  // Delete
  async delete(req, res, next) {
    try {
      const result = await userService.deleteUser(req.params.id);
      res.json({
        success: true,
        message: result.message
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new UserController();
```

**Routes:**
```javascript
// routes/userRoutes.js
const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');

router.post('/', userController.create);
router.get('/', userController.getAll);
router.get('/:id', userController.getById);
router.put('/:id', userController.update);
router.delete('/:id', userController.delete);

module.exports = router;
```

### 7.3 Error Handling and Logging

**Error Handler Middleware:**
```javascript
// middleware/errorHandler.js
const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  // Sequelize Validation Error
  if (err.name === 'SequelizeValidationError') {
    return res.status(400).json({
      success: false,
      error: 'Validation Error',
      details: err.errors.map(e => ({
        field: e.path,
        message: e.message
      }))
    });
  }

  // Sequelize Unique Constraint Error
  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({
      success: false,
      error: 'Duplicate Entry',
      details: err.errors.map(e => ({
        field: e.path,
        message: `${e.path} already exists`
      }))
    });
  }

  // Sequelize Foreign Key Constraint Error
  if (err.name === 'SequelizeForeignKeyConstraintError') {
    return res.status(400).json({
      success: false,
      error: 'Foreign Key Constraint Error',
      message: 'Referenced record does not exist'
    });
  }

  // Sequelize Database Error
  if (err.name === 'SequelizeDatabaseError') {
    return res.status(500).json({
      success: false,
      error: 'Database Error',
      message: process.env.NODE_ENV === 'development' ? err.message : 'An error occurred'
    });
  }

  // Sequelize Connection Error
  if (err.name === 'SequelizeConnectionError') {
    return res.status(503).json({
      success: false,
      error: 'Database Connection Error',
      message: 'Unable to connect to database'
    });
  }

  // Default error
  res.status(err.statusCode || 500).json({
    success: false,
    error: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

module.exports = errorHandler;
```

**Logger Setup (Winston):**
```javascript
// utils/logger.js
const winston = require('winston');
const path = require('path');

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.splat(),
    winston.format.json()
  ),
  defaultMeta: { service: 'wings-api' },
  transports: [
    // Write all logs to console
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      )
    }),
    // Write all logs to combined.log
    new winston.transports.File({
      filename: path.join('logs', 'combined.log')
    }),
    // Write errors to error.log
    new winston.transports.File({
      filename: path.join('logs', 'error.log'),
      level: 'error'
    })
  ]
});

// Add CloudWatch transport for production
if (process.env.NODE_ENV === 'production') {
  const CloudWatchTransport = require('winston-cloudwatch');
  
  logger.add(new CloudWatchTransport({
    logGroupName: '/aws/wings-api',
    logStreamName: `${process.env.NODE_ENV}-${new Date().toISOString().split('T')[0]}`,
    awsRegion: process.env.AWS_REGION,
    jsonMessage: true
  }));
}

module.exports = logger;
```

---

## 8. Production Best Practices

### 8.1 Connection Pooling Optimization

**Recommended pool settings:**

```javascript
// For typical web application
pool: {
  max: 20,           // Maximum connections
  min: 5,            // Minimum connections
  acquire: 60000,    // Maximum time to acquire connection (60s)
  idle: 10000,       // Maximum idle time (10s)
  evict: 10000,      // Eviction interval (10s)
  maxUses: 1000      // Max uses per connection before refresh
}

// For high-traffic applications
pool: {
  max: 50,
  min: 10,
  acquire: 60000,
  idle: 5000,
  evict: 5000,
  maxUses: 2000
}

// For low-traffic/serverless
pool: {
  max: 5,
  min: 0,
  acquire: 30000,
  idle: 10000
}
```

**Monitor pool usage:**
```javascript
// utils/poolMonitor.js
const { sequelize } = require('../models');

function monitorPool() {
  const pool = sequelize.connectionManager.pool;
  
  setInterval(() => {
    console.log('Pool Status:', {
      size: pool.size,
      available: pool.available,
      using: pool.using,
      waiting: pool.waiting
    });
  }, 30000); // Every 30 seconds
}

module.exports = monitorPool;
```

### 8.2 Performance Tuning

**1. Query Optimization:**
```javascript
// Use eager loading to avoid N+1 queries
const orders = await ShopOrder.findAll({
  include: [
    {
      model: Shop,
      as: 'shop',
      attributes: ['code', 'name', 'location']
    },
    {
      model: Vehicle,
      as: 'vehicle',
      attributes: ['vehicleId', 'registrationNumber']
    }
  ]
});

// Use attributes to select only needed fields
const users = await User.findAll({
  attributes: ['id', 'username', 'email'],
  where: { status: 'active' }
});

// Use raw queries for complex operations
const [results] = await sequelize.query(
  'SELECT * FROM users WHERE status = :status',
  {
    replacements: { status: 'active' },
    type: QueryTypes.SELECT
  }
);
```

**2. Indexing Strategy:**
```javascript
// Add composite indexes for common queries
indexes: [
  // For queries filtering by shop and date
  {
    fields: ['shopId', 'orderDate']
  },
  // For status-based queries
  {
    fields: ['status'],
    where: { status: 'pending' } // Partial index
  }
]
```

**3. Caching:**
```javascript
// utils/cache.js (using Redis)
const Redis = require('ioredis');
const redis = new Redis(process.env.REDIS_URL);

async function getCachedOrFetch(key, fetchFn, ttl = 3600) {
  // Try cache first
  const cached = await redis.get(key);
  if (cached) {
    return JSON.parse(cached);
  }
  
  // Fetch from database
  const data = await fetchFn();
  
  // Store in cache
  await redis.setex(key, ttl, JSON.stringify(data));
  
  return data;
}

// Usage in service
async getAllShops() {
  return getCachedOrFetch('shops:all', async () => {
    return await Shop.findAll();
  }, 3600); // 1 hour cache
}
```

**4. Database Connection Management:**
```javascript
// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, closing database connections...');
  await sequelize.close();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('SIGINT received, closing database connections...');
  await sequelize.close();
  process.exit(0);
});
```

### 8.3 Security

**1. Secrets Management:**

**Using AWS Secrets Manager:**
```javascript
// config/secrets.js
const AWS = require('aws-sdk');
const secretsManager = new AWS.SecretsManager({
  region: process.env.AWS_REGION
});

async function getSecret(secretName) {
  try {
    const data = await secretsManager.getSecretValue({
      SecretId: secretName
    }).promise();
    
    if ('SecretString' in data) {
      return JSON.parse(data.SecretString);
    }
  } catch (error) {
    console.error('Error retrieving secret:', error);
    throw error;
  }
}

// Usage
async function getDatabaseCredentials() {
  const secret = await getSecret('wings/database/credentials');
  return {
    username: secret.username,
    password: secret.password,
    host: secret.host,
    database: secret.database
  };
}

module.exports = { getSecret, getDatabaseCredentials };
```

**Updated database config with Secrets Manager:**
```javascript
// config/database.js
const { getDatabaseCredentials } = require('./secrets');

async function initializeSequelize() {
  const credentials = await getDatabaseCredentials();
  
  return new Sequelize(
    credentials.database,
    credentials.username,
    credentials.password,
    {
      host: credentials.host,
      // ... rest of config
    }
  );
}

module.exports = initializeSequelize();
```

**2. SQL Injection Prevention:**
```javascript
// ALWAYS use parameterized queries
// ✓ Good
const users = await User.findAll({
  where: {
    email: req.query.email
  }
});

// ✓ Good (raw query with replacements)
const [results] = await sequelize.query(
  'SELECT * FROM users WHERE email = :email',
  {
    replacements: { email: req.query.email },
    type: QueryTypes.SELECT
  }
);

// ✗ Bad - NEVER DO THIS
const [results] = await sequelize.query(
  `SELECT * FROM users WHERE email = '${req.query.email}'`
);
```

**3. Rate Limiting:**
```javascript
// middleware/rateLimiter.js
const rateLimit = require('express-rate-limit');
const RedisStore = require('rate-limit-redis');
const Redis = require('ioredis');

const redisClient = new Redis(process.env.REDIS_URL);

const limiter = rateLimit({
  store: new RedisStore({
    client: redisClient,
    prefix: 'rl:'
  }),
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests, please try again later'
});

module.exports = limiter;
```

**4. Input Validation:**
```javascript
// middleware/validator.js
const { body, validationResult } = require('express-validator');

const validateUser = [
  body('email').isEmail().normalizeEmail(),
  body('username').isLength({ min: 3, max: 50 }).trim().escape(),
  body('role').isIn(['admin', 'driver', 'manager', 'user']),
  
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    next();
  }
];

// Usage
router.post('/users', validateUser, userController.create);
```

### 8.4 Monitoring and Logging

**1. Application Performance Monitoring (APM):**

**Using AWS CloudWatch:**
```javascript
// utils/metrics.js
const AWS = require('aws-sdk');
const cloudwatch = new AWS.CloudWatch({
  region: process.env.AWS_REGION
});

async function putMetric(metricName, value, unit = 'Count') {
  const params = {
    Namespace: 'WingsAPI',
    MetricData: [
      {
        MetricName: metricName,
        Value: value,
        Unit: unit,
        Timestamp: new Date()
      }
    ]
  };
  
  try {
    await cloudwatch.putMetricData(params).promise();
  } catch (error) {
    console.error('Error sending metric:', error);
  }
}

// Usage
await putMetric('DatabaseQueryTime', queryTime, 'Milliseconds');
await putMetric('ActiveConnections', pool.using, 'Count');
```

**2. Database Query Logging:**
```javascript
// config/database.js
const sequelize = new Sequelize({
  // ...
  logging: (sql, timing) => {
    if (timing > 1000) { // Log slow queries (>1s)
      logger.warn('Slow Query', {
        sql,
        timing,
        timestamp: new Date()
      });
      
      // Send metric to CloudWatch
      putMetric('SlowQueryCount', 1);
    }
  },
  benchmark: true
});
```

**3. Health Check Endpoint:**
```javascript
// routes/healthRoutes.js
const express = require('express');
const router = express.Router();
const { sequelize } = require('../models');

router.get('/health', async (req, res) => {
  try {
    // Check database connection
    await sequelize.authenticate();
    
    // Get pool status
    const pool = sequelize.connectionManager.pool;
    
    res.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      database: {
        connected: true,
        pool: {
          size: pool.size,
          available: pool.available,
          using: pool.using
        }
      }
    });
  } catch (error) {
    res.status(503).json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      error: error.message
    });
  }
});

module.exports = router;
```

**4. Automated Alerts:**

**CloudWatch Alarms (AWS CLI):**
```bash
# Create alarm for high database connections
aws cloudwatch put-metric-alarm \
  --alarm-name wings-db-high-connections \
  --alarm-description "Alert when DB connections exceed 80%" \
  --metric-name DatabaseConnections \
  --namespace AWS/RDS \
  --statistic Average \
  --period 300 \
  --threshold 16 \
  --comparison-operator GreaterThanThreshold \
  --evaluation-periods 2 \
  --alarm-actions arn:aws:sns:us-east-1:YOUR_ACCOUNT:wings-alerts

# Create alarm for slow queries
aws cloudwatch put-metric-alarm \
  --alarm-name wings-slow-queries \
  --alarm-description "Alert on slow queries" \
  --metric-name SlowQueryCount \
  --namespace WingsAPI \
  --statistic Sum \
  --period 300 \
  --threshold 10 \
  --comparison-operator GreaterThanThreshold \
  --evaluation-periods 1 \
  --alarm-actions arn:aws:sns:us-east-1:YOUR_ACCOUNT:wings-alerts
```

---

## Quick Start Checklist

- [ ] Install PostgreSQL packages: `npm install pg pg-hstore`
- [ ] Install Sequelize CLI: `npm install --save-dev sequelize-cli`
- [ ] Create Aurora PostgreSQL cluster in AWS
- [ ] Configure security groups and networking
- [ ] Update `.env` with Aurora connection details
- [ ] Download RDS CA certificate
- [ ] Update `config/database.js` for PostgreSQL
- [ ] Test database connection
- [ ] Create migrations for existing models
- [ ] Run migrations: `npm run migrate`
- [ ] Update seeders for PostgreSQL
- [ ] Run seeders: `npm run seed`
- [ ] Test CRUD operations
- [ ] Set up monitoring and logging
- [ ] Configure backups and recovery
- [ ] Deploy and monitor

---

## Useful Commands

```bash
# Database
npm run migrate                    # Run all migrations
npm run migrate:undo              # Undo last migration
npm run migrate:status            # Check migration status
npm run seed                      # Run all seeders
npm run seed:undo:all            # Undo all seeders

# Generate
npx sequelize-cli migration:generate --name migration-name
npx sequelize-cli seed:generate --name seeder-name

# PostgreSQL Client
psql -h wings-aurora-cluster.cluster-xyz.us-east-1.rds.amazonaws.com -U postgres -d wings_production

# AWS Aurora
aws rds describe-db-clusters --db-cluster-identifier wings-aurora-cluster
aws rds describe-db-instances

# Logs
tail -f logs/combined.log
tail -f logs/error.log
```

---

## Additional Resources

- [Sequelize Documentation](https://sequelize.org/docs/v6/)
- [AWS Aurora PostgreSQL Best Practices](https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/Aurora.BestPractices.html)
- [PostgreSQL Performance Tuning](https://www.postgresql.org/docs/current/performance-tips.html)
- [Node.js Production Best Practices](https://nodejs.org/en/docs/guides/nodejs-docker-webapp/)

---

**Last Updated:** January 12, 2026
**Version:** 1.0.0
