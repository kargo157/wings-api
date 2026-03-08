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
  } catch (error) {
    console.error('Database connection error:', error.message);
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
    // Only log if it's not a connection closed error
    if (!error.message.includes('connection is closed')) {
      console.error('Error closing database:', error.message);
    }
  }
});

// Note: No beforeEach clearing is performed here.
// Baseline data seeded in globalSetup.js is persisted throughout the test run.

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
