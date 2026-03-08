/**
 * Test Utilities
 * Helper functions for testing
 */

const { User } = require("../models");
const crypto = require("crypto");

/**
 * Generate a unique ID for testing
 */
const generateUniqueId = () => crypto.randomBytes(4).toString("hex") + Date.now();

/**
 * Create a test user
 */
const createTestUser = async (userData = {}) => {
  const defaultData = {
    username: `user_${generateUniqueId()}`,
    firstName: "Test",
    lastName: "User",
    email: `test_${generateUniqueId()}@example.com`,
    phone: "1234567890",
    role: "user",
    status: "Active",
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
      username: `user_${generateUniqueId()}_${i}`,
      firstName: `FirstName${i}`,
      lastName: `LastName${i}`,
      email: `test_${generateUniqueId()}_${i}@example.com`,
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
 * Generate valid user data for testing
 */
const getValidUserData = () => ({
  username: `user_${generateUniqueId()}`,
  firstName: "John",
  lastName: "Doe",
  email: `john_${generateUniqueId()}@example.com`,
  phone: "9876543210",
  role: "driver",
  status: "Active",
});

/**
 * Generate invalid user data for testing
 */
const getInvalidUserData = () => ({
  username: "", // Missing required field
  firstName: "",
  lastName: "Doe",
  email: "invalid-email", // Invalid email format
  phone: "9876543210",
});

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
  getValidUserData,
  getInvalidUserData,
  verifySuccessResponse,
  verifyErrorResponse,
};
