/**
 * User API Integration Tests
 * End-to-end tests for all user endpoints
 */

const request = require("supertest");
const app = require("../../../app");
const { User } = require("../../../models");
const {
  createTestUser,
  createTestUsers,
  getValidUserData,
  verifySuccessResponse,
  verifyErrorResponse,
} = require("../../testUtils");

describe("User API - Integration Tests", () => {
  const apiPath = "/api/users";

  describe("POST /api/users - Create User", () => {
    it("should create a user with valid data", async () => {
      const userData = {
        username: `newuser_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        firstName: "John",
        lastName: "Doe",
        email: `john_${Date.now() + Math.random().toString(36).substring(2, 7)}@example.com`,
        phone: "9876543210",
        role: "driver",
      };

      const response = await request(app).post(apiPath).send(userData);

      verifySuccessResponse(response, 201);
      expect(response.body.data).toHaveProperty("id");
      expect(response.body.data.username).toBe(userData.username);
      expect(response.body.data.role).toBe(userData.role);
      expect(response.body.data.status).toBe("Active");
    });

    it("should reject user with missing required fields", async () => {
      const response = await request(app)
        .post(apiPath)
        .send({
          username: `user_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
          firstName: "John",
        });

      expect(response.status).toBe(400);
    });

    it("should reject user with invalid email", async () => {
      const response = await request(app)
        .post(apiPath)
        .send({
          ...getValidUserData(),
          email: "invalid-email",
        });

      expect(response.status).toBe(400);
    });

    it("should reject duplicate username", async () => {
      const username = `user_${Date.now() + Math.random().toString(36).substring(2, 7)}`;
      await request(app)
        .post(apiPath)
        .send({
          ...getValidUserData(),
          username,
        });

      const response = await request(app)
        .post(apiPath)
        .send({
          ...getValidUserData(),
          username,
          email: `diff_${Date.now() + Math.random().toString(36).substring(2, 7)}@example.com`,
        });

      expect(response.status).toBe(400);
    });

    it("should reject duplicate email", async () => {
      const email = `user_${Date.now() + Math.random().toString(36).substring(2, 7)}@example.com`;
      await request(app)
        .post(apiPath)
        .send({
          ...getValidUserData(),
          email,
        });

      const response = await request(app)
        .post(apiPath)
        .send({
          ...getValidUserData(),
          email,
          username: `diff_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        });

      expect(response.status).toBe(400);
    });

    it("should set default role and status", async () => {
      const response = await request(app)
        .post(apiPath)
        .send({
          username: `user_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
          firstName: "John",
          lastName: "Doe",
          email: `john_${Date.now() + Math.random().toString(36).substring(2, 7)}@example.com`,
          phone: "9876543210",
        });

      verifySuccessResponse(response, 201);
      expect(response.body.data.role).toBe("user");
      expect(response.body.data.status).toBe("Active");
    });

    it("should accept all valid roles", async () => {
      const roles = ["admin", "driver", "manager", "user"];

      for (const role of roles) {
        const response = await request(app)
          .post(apiPath)
          .send({
            username: `user_${role}_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
            firstName: "Test",
            lastName: "User",
            email: `test_${role}_${Date.now() + Math.random().toString(36).substring(2, 7)}@example.com`,
            phone: "9876543210",
            role,
          });

        verifySuccessResponse(response, 201);
        expect(response.body.data.role).toBe(role);
      }
    });

    it("should reject invalid role", async () => {
      const response = await request(app)
        .post(apiPath)
        .send({
          ...getValidUserData(),
          role: "superuser",
        });

      expect(response.status).toBe(400);
    });
  });

  describe("GET /api/users - Get All Users", () => {
    it("should return all users", async () => {
      await createTestUsers(2);

      const response = await request(app).get(apiPath);

      verifySuccessResponse(response, 200);
      expect(response.body.count).toBeGreaterThanOrEqual(2);
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    it("should exclude soft deleted users", async () => {
      const user1 = await createTestUser();
      const user2 = await createTestUser();

      await user1.destroy();

      const response = await request(app).get(apiPath);

      verifySuccessResponse(response, 200);
      const userIds = response.body.data.map((u) => u.id);
      expect(userIds).not.toContain(user1.id);
      expect(userIds).toContain(user2.id);
    });

    it("should include all required user properties", async () => {
      await createTestUser(getValidUserData());

      const response = await request(app).get(apiPath);

      const user = response.body.data[0];
      expect(user).toHaveProperty("id");
      expect(user).toHaveProperty("username");
      expect(user).toHaveProperty("firstName");
      expect(user).toHaveProperty("lastName");
      expect(user).toHaveProperty("fullName");
      expect(user).toHaveProperty("email");
      expect(user).toHaveProperty("role");
      expect(user).toHaveProperty("status");
    });
  });

  describe("GET /api/users/:id - Get User by ID", () => {
    it("should return user by valid ID", async () => {
      const userData = getValidUserData();
      const user = await createTestUser(userData);

      const response = await request(app).get(`${apiPath}/${user.id}`);

      verifySuccessResponse(response, 200);
      expect(response.body.data.id).toBe(user.id);
      expect(response.body.data.username).toBe(userData.username);
    });

    it("should return 404 for non-existent user", async () => {
      const response = await request(app).get(`${apiPath}/99999`);

      expect(response.status).toBe(404);
      verifyErrorResponse(response, 404);
    });

    it("should return 404 for soft deleted user", async () => {
      const user = await createTestUser();
      await user.destroy();

      const response = await request(app).get(`${apiPath}/${user.id}`);

      expect(response.status).toBe(404);
    });
  });

  describe("PUT /api/users/:id - Update User", () => {
    it("should update user with valid data", async () => {
      const user = await createTestUser();

      const response = await request(app).put(`${apiPath}/${user.id}`).send({
        firstName: "UpdatedFirst",
        lastName: "UpdatedLast",
        role: "admin",
      });

      verifySuccessResponse(response, 200);
      expect(response.body.data.firstName).toBe("UpdatedFirst");
      expect(response.body.data.role).toBe("admin");
    });

    it("should return 404 for non-existent user", async () => {
      const response = await request(app)
        .put(`${apiPath}/99999`)
        .send({ firstName: "Updated" });

      expect(response.status).toBe(404);
    });

    it("should reject duplicate email", async () => {
      const user1 = await createTestUser();
      const user2 = await createTestUser();

      const response = await request(app)
        .put(`${apiPath}/${user2.id}`)
        .send({ email: user1.email });

      expect(response.status).toBe(400);
    });

    it("should reject duplicate username", async () => {
      const user1 = await createTestUser();
      const user2 = await createTestUser();

      const response = await request(app)
        .put(`${apiPath}/${user2.id}`)
        .send({ username: user1.username });

      expect(response.status).toBe(400);
    });

    it("should reject invalid email format", async () => {
      const user = await createTestUser();

      const response = await request(app)
        .put(`${apiPath}/${user.id}`)
        .send({ email: "invalid-email" });

      expect(response.status).toBe(400);
    });

    it("should reject invalid role", async () => {
      const user = await createTestUser();

      const response = await request(app)
        .put(`${apiPath}/${user.id}`)
        .send({ role: "superuser" });

      expect(response.status).toBe(400);
    });
  });

  describe("DELETE /api/users/:id - Delete User", () => {
    it("should soft delete user successfully", async () => {
      const user = await createTestUser();

      const response = await request(app).delete(`${apiPath}/${user.id}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });

    it("should return 404 for non-existent user", async () => {
      const response = await request(app).delete(`${apiPath}/99999`);

      expect(response.status).toBe(404);
      verifyErrorResponse(response, 404);
    });

    it("should exclude deleted user from GET requests", async () => {
      const user = await createTestUser();

      await request(app).delete(`${apiPath}/${user.id}`);

      const response = await request(app).get(`${apiPath}/${user.id}`);

      expect(response.status).toBe(404);
    });
  });
});
