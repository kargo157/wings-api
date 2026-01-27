/**
 * Test Utilities
 * Helper functions for testing
 */

const { User } = require("../models");

/**
 * Create a test user
 */
const createTestUser = async (userData = {}) => {
  const defaultData = {
    username: `testuser_${Date.now()}`,
    firstName: "Test",
    lastName: "User",
    email: `test_${Date.now()}@example.com`,
    phone: "1234567890",
    role: "user",
    status: "Active",
    password: "password123",
  };

  return User.create({ ...defaultData, ...userData });
};

/**
 * Create multiple test users
 */
const createTestUsers = async (count = 3, userData = {}) => {
  const users = [];
  for (let i = 0; i < count; i++) {
    const user = await createTestUser({
      username: `testuser_${Date.now()}_${i}`,
      firstName: `FirstName${i}`,
      lastName: `LastName${i}`,
      email: `test_${Date.now()}_${i}@example.com`,
      ...userData,
    });
    users.push(user);
  }
  return users;
};

/**
 * Create mock request/response objects for unit tests
 */
const createMockReqRes = (reqBody = {}, reqParams = {}) => {
  const req = {
    body: reqBody,
    params: reqParams,
  };
  const res = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn(),
  };
  const next = jest.fn();

  return { req, res, next };
};

/**
 * Valid user data for testing
 */
const validUserData = {
  username: `testuser_${Date.now()}`,
  firstName: "John",
  lastName: "Doe",
  email: `john_${Date.now()}@example.com`,
  phone: "9876543210",
  role: "driver",
  status: "Active",
  password: "password123",
};

/**
 * Invalid user data for testing
 */
const invalidUserData = {
  username: "", // Missing required field
  firstName: "",
  lastName: "Doe",
  email: "invalid-email", // Invalid email format
  phone: "9876543210",
};

/**
 * Verify response structure
 */
const verifySuccessResponse = (response, expectedStatusCode = 200) => {
  expect(response.status).toBe(expectedStatusCode);
  expect(response.body).toHaveProperty("success");
  expect(response.body.success).toBe(true);
  expect(response.body).toHaveProperty("data");
};

/**
 * Verify error response structure
 */
const verifyErrorResponse = (response, expectedStatusCode) => {
  expect(response.status).toBe(expectedStatusCode);
  expect(response.body).toHaveProperty("success");
  expect(response.body.success).toBe(false);
};

module.exports = {
  createTestUser,
  createTestUsers,
  createMockReqRes,
  validUserData,
  invalidUserData,
  verifySuccessResponse,
  verifyErrorResponse,
};
