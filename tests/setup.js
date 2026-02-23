/**
 * Test Setup and Configuration
 * Initializes test environment, database, and common utilities
 */

// Load test environment variables BEFORE importing database config
require('dotenv').config({ path: '.env.test', override: true });

// Set test environment
process.env.NODE_ENV = 'test';

const sequelize = require('../config/database');

beforeAll(async () => {
  try {
    // Ensure database connection
    await sequelize.authenticate();
    // Sync database for tests with alter: true to ensure columns exist
    await sequelize.sync({ force: false, alter: true });
  } catch (error) {
    console.error('Database setup error:', error.message);
    throw error;
  }
});


afterAll(async () => {
  try {
    // Close database connection
    if (sequelize && typeof sequelize.close === 'function') {
      await sequelize.close();
    }
  } catch (error) {
    console.error('Error closing database:', error.message);
  }
});

// Clear database before each test
beforeEach(async () => {
  try {
    const tables = Object.keys(sequelize.models);
    for (const table of tables) {
      if (sequelize.models[table]) {
        await sequelize.models[table].destroy({ where: {}, force: true });
      }
    }
  } catch (error) {
    console.error('Error clearing database:', error.message);
  }
});

// Suppress console output during tests
const originalLog = console.log;
const originalError = console.error;
const originalWarn = console.warn;

beforeEach(() => {
  console.log = jest.fn();
  console.error = jest.fn();
  console.warn = jest.fn();
});

afterEach(() => {
  console.log = originalLog;
  console.error = originalError;
  console.warn = originalWarn;
});


// Increase timeout for database operations
jest.setTimeout(30000);
