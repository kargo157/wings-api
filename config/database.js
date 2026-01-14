const { Sequelize } = require('sequelize');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

/**
 * AWS Aurora PostgreSQL Database Configuration
 * Production-ready configuration for connecting to RDS
 */

// SSL Configuration for AWS RDS/Aurora
const getSSLConfig = () => {
  if (process.env.DB_SSL !== 'true') {
    return false;
  }

  const caPath = path.resolve(__dirname, 'rds-ca-bundle.pem');

  // Warn if certificate is missing
  if (!fs.existsSync(caPath)) {
    console.warn('⚠️  RDS CA certificate not found at:', caPath);
    console.warn('    Download from: https://truststore.pki.rds.amazonaws.com/global/global-bundle.pem');
    console.warn('    Or run: npm run aurora:download-cert');
  }

  const sslConfig = {
    require: true,
    rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false'
  };

  // Add CA certificate if available
  if (fs.existsSync(caPath)) {
    sslConfig.ca = fs.readFileSync(caPath);
  }

  return sslConfig;
};

// Connection Pool Configuration (optimized for Aurora)
const poolConfig = {
  max: parseInt(process.env.DB_POOL_MAX) || 20,
  min: parseInt(process.env.DB_POOL_MIN) || 5,
  acquire: parseInt(process.env.DB_POOL_ACQUIRE) || 60000,
  idle: parseInt(process.env.DB_POOL_IDLE) || 10000,
  evict: 10000,
  maxUses: parseInt(process.env.DB_POOL_MAX_USES) || 1000
};

// Read Replica Configuration (optional)
const getReplicationConfig = () => {
  if (!process.env.DB_READ_HOST) {
    return undefined;
  }

  return {
    read: [{
      host: process.env.DB_READ_HOST,
      username: process.env.DB_USER,
      password: process.env.DB_PASSWORD
    }],
    write: {
      host: process.env.DB_HOST,
      username: process.env.DB_USER,
      password: process.env.DB_PASSWORD
    }
  };
};

// Sequelize Instance Configuration
const sequelizeConfig = {
  // Database credentials
  host: process.env.DB_HOST,
  port: process.env.DB_PORT || 5432,
  dialect: 'postgres',
  database: process.env.DB_NAME,
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,

  // Use replication if configured (only add if DB_READ_HOST is set)
  ...(process.env.DB_READ_HOST && { replication: getReplicationConfig() }),

  // Connection pool
  pool: poolConfig,

  // PostgreSQL-specific options
  dialectOptions: {
    ssl: getSSLConfig(),
    connectTimeout: 60000,
    statement_timeout: 60000,
    idle_in_transaction_session_timeout: 60000,
    application_name: 'wings-api',

    // Aurora Serverless support
    ...(process.env.AURORA_SERVERLESS === 'true' && {
      keepAlive: true,
      keepAliveInitialDelayMillis: 10000
    })
  },

  // Logging configuration
  logging: process.env.DB_LOGGING === 'true' ? (sql, timing) => {
    console.log(`[${timing}ms] ${sql}`);
    if (timing > 1000) {
      console.warn(`⚠️  Slow Query (${timing}ms):`, sql);
    }
  } : false,

  // Enable benchmarking in development
  benchmark: process.env.NODE_ENV === 'development',

  // Timezone (IST for India)
  timezone: process.env.DB_TIMEZONE || '+05:30',

  // Model defaults
  define: {
    timestamps: true,
    underscored: false,
    freezeTableName: false,
    paranoid: false,
    charset: 'utf8',
    collate: 'utf8_general_ci'
  },

  // Query configuration
  query: {
    raw: false,
    nest: false
  },

  // Retry configuration for connection errors
  retry: {
    max: 3,
    match: [
      /SequelizeConnectionError/,
      /SequelizeConnectionRefusedError/,
      /SequelizeHostNotFoundError/,
      /SequelizeHostNotReachableError/,
      /SequelizeInvalidConnectionError/,
      /SequelizeConnectionTimedOutError/,
      /TimeoutError/,
      /ECONNREFUSED/,
      /ETIMEDOUT/,
      /EHOSTUNREACH/
    ],
    backoffBase: 1000,
    backoffExponent: 1.5,
    timeout: 60000,
    name: 'query'
  }
};

// Create Sequelize instance
const sequelize = new Sequelize(sequelizeConfig);

/**
 * Test database connection on startup
 */
const testConnection = async () => {
  try {
    await sequelize.authenticate();
    console.log('✓ AWS Aurora PostgreSQL connection established');

    // Log connection details (without sensitive info)
    console.log('  Database:', process.env.DB_NAME);
    console.log('  Host:', process.env.DB_HOST);
    console.log('  Port:', process.env.DB_PORT || 5432);
    console.log('  Pool Max:', poolConfig.max);
    console.log('  SSL:', process.env.DB_SSL === 'true' ? 'Enabled' : 'Disabled');

    if (process.env.DB_READ_HOST) {
      console.log('  Read Replica:', process.env.DB_READ_HOST);
    }

  } catch (error) {
    console.error('✗ Unable to connect to AWS Aurora PostgreSQL');
    console.error('  Error:', error.message);

    // Provide helpful error messages
    if (error.message.includes('ENOTFOUND') || error.message.includes('EHOSTUNREACH')) {
      console.error('  → Cannot reach database host');
      console.error('    - Check DB_HOST in .env');
      console.error('    - Verify VPC security groups allow inbound on port 5432');
      console.error('    - Ensure database is accessible from your IP');
    } else if (error.message.includes('password authentication failed')) {
      console.error('  → Authentication failed');
      console.error('    - Verify DB_USER and DB_PASSWORD in .env');
    } else if (error.message.includes('database') && error.message.includes('does not exist')) {
      console.error('  → Database does not exist');
      console.error('    - Create database:', process.env.DB_NAME);
    } else if (error.message.includes('SSL') || error.message.includes('ssl')) {
      console.error('  → SSL connection failed');
      console.error('    - Run: npm run aurora:download-cert');
      console.error('    - Set DB_SSL=true in .env');
    }

    throw error;
  }
};

// Test connection if not in test environment
if (process.env.NODE_ENV !== 'test') {
  testConnection();
}

/**
 * Graceful shutdown handler
 */
const gracefulShutdown = async (signal) => {
  console.log(`\n${signal} received, closing database connections...`);

  try {
    await sequelize.close();
    console.log('✓ Database connections closed successfully');
    process.exit(0);
  } catch (error) {
    console.error('✗ Error closing database connections:', error);
    process.exit(1);
  }
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

module.exports = sequelize;
