const { Sequelize } = require('sequelize');
const fs = require('fs');
const path = require('path');
const logger = require('../utils/logger');
// Tests read their DB config from .env.test (jest sets NODE_ENV=test)
require('dotenv').config({
  path: process.env.NODE_ENV === 'test'
    ? path.resolve(__dirname, '../.env.test')
    : path.resolve(__dirname, '../.env'),
});

/**
 * AWS Aurora PostgreSQL Database Configuration
 */

// SSL Configuration for AWS RDS/Aurora
const getSSLConfig = () => {
  if (process.env.DB_SSL !== 'true') {
    return false;
  }

  const caPath = path.resolve(__dirname, 'rds-ca-bundle.pem');

  if (!fs.existsSync(caPath)) {
    logger.warn(
      'RDS CA certificate not found. SSL might fail. or run: npm run rds:download-cert'
    );
  }

  return {
    require: true,
    rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false',
    ...(fs.existsSync(caPath) && { ca: fs.readFileSync(caPath) }),
  };
};

// Connection Pool Configuration
const poolConfig = {
  max: parseInt(process.env.DB_POOL_MAX, 10) || 20,
  min: parseInt(process.env.DB_POOL_MIN, 10) || 5,
  acquire: parseInt(process.env.DB_POOL_ACQUIRE, 10) || 60000,
  idle: parseInt(process.env.DB_POOL_IDLE, 10) || 10000,
  evict: 10000,
  maxUses: parseInt(process.env.DB_POOL_MAX_USES, 10) || 1000,
};

// Determine database name based on NODE_ENV
const env = process.env.NODE_ENV || 'development';
const dbName = env === 'test'
  ? (process.env.DB_NAME_TEST || `${process.env.DB_NAME}_test`)
  : process.env.DB_NAME;

// Sequelize Instance Configuration
const sequelizeConfig = {
  host: process.env.DB_HOST,
  port: process.env.DB_PORT || 5432,
  dialect: 'postgres',
  database: dbName,


  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  pool: poolConfig,
  dialectOptions: {
    ssl: getSSLConfig(),
    connectTimeout: 60000,
    application_name: 'wings-api',
    ...(process.env.AURORA_SERVERLESS === 'true' && {
      keepAlive: true,
      keepAliveInitialDelayMillis: 10000,
    }),
  },
  logging: (sql, timing) => logger.query(sql, timing),
  benchmark: process.env.NODE_ENV === 'development',
  timezone: process.env.DB_TIMEZONE || '+05:30',
  define: {
    timestamps: true,
    underscored: false,
    freezeTableName: false,
  },
  retry: {
    max: 3,
    match: [
      /SequelizeConnectionError/,
      /SequelizeConnectionRefusedError/,
      /SequelizeHostNotFoundError/,
      /SequelizeConnectionTimedOutError/,
      /TimeoutError/,
      /ECONNREFUSED/,
      /ETIMEDOUT/,
    ],
    backoffBase: 1000,
    backoffExponent: 1.5,
  },
};

const sequelize = new Sequelize(sequelizeConfig);

/**
 * Graceful shutdown handler
 */
const gracefulShutdown = async (signal) => {
  logger.info(`${signal} received, closing database connections...`);
  try {
    await sequelize.close();
    logger.info('✓ Database connections closed successfully');
    process.exit(0);
  } catch (error) {
    logger.error('✗ Error closing database connections:', error);
    process.exit(1);
  }
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

module.exports = sequelize;
