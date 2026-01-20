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
  validUserData,
  verifySuccessResponse,
  verifyErrorResponse,
} = require("../../testUtils");

describe("User API - Integration Tests", () => {
  const apiPath = "/api/users";

  describe("POST /api/users - Create User", () => {
    it("should create a user with valid data", async () => {
      const userData = {
        username: `newuser_${Date.now()}`,
        firstName: "John",
        lastName: "Doe",
        email: `john_${Date.now()}@example.com`,
        phone: "9876543210",
        role: "driver",
      };

      const response = await request(app).post(apiPath).send(userData);

      verifySuccessResponse(response, 201);
      expect(response.body.data).toHaveProperty("id");
      expect(response.body.data.username).toBe(userData.username);
      expect(response.body.data.firstName).toBe(userData.firstName);
      expect(response.body.data.lastName).toBe(userData.lastName);
      expect(response.body.data.email).toBe(userData.email);
      expect(response.body.data.phone).toBe(userData.phone);
      expect(response.body.data.role).toBe(userData.role);
      expect(response.body.data.status).toBe("Active");
    });

    it("should not create user with missing required fields", async () => {
      const incompleteData = {
        username: `user_${Date.now()}`,
        firstName: "John",
        // Missing lastName
        email: `john_${Date.now()}@example.com`,
      };

      const response = await request(app).post(apiPath).send(incompleteData);

      expect(response.status).toBe(400);
      verifyErrorResponse(response, 400);
    });

    it("should not create user with invalid email", async () => {
      const userData = {
        ...validUserData,
        email: "invalid-email-format",
      };

      const response = await request(app).post(apiPath).send(userData);

      expect(response.status).toBe(400);
    });

    it("should not create user with duplicate username", async () => {
      const userData = {
        ...validUserData,
        username: "uniqueusername123",
      };

      // Create first user
      await request(app).post(apiPath).send(userData);

      // Try to create duplicate
      const response = await request(app)
        .post(apiPath)
        .send({
          ...validUserData,
          username: "uniqueusername123",
          email: `different_${Date.now()}@example.com`,
        });

      expect(response.status).toBe(400);
    });

    it("should not create user with duplicate email", async () => {
      const email = `unique_${Date.now()}@example.com`;
      const userData = {
        ...validUserData,
        email,
      };

      // Create first user
      await request(app).post(apiPath).send(userData);

      // Try to create duplicate email
      const response = await request(app)
        .post(apiPath)
        .send({
          ...validUserData,
          email,
          username: `different_${Date.now()}`,
        });

      expect(response.status).toBe(400);
    });

    it("should set default values when not provided", async () => {
      const userData = {
        username: `user_${Date.now()}`,
        firstName: "John",
        lastName: "Doe",
        email: `john_${Date.now()}@example.com`,
      };

      const response = await request(app).post(apiPath).send(userData);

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
            username: `user_${role}_${Date.now()}`,
            firstName: "Test",
            lastName: "User",
            email: `test_${role}_${Date.now()}@example.com`,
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
          ...validUserData,
          role: "superuser",
        });

      expect(response.status).toBe(400);
    });

    it("should accept optional phone number", async () => {
      const userData = {
        username: `user_${Date.now()}`,
        firstName: "John",
        lastName: "Doe",
        email: `john_${Date.now()}@example.com`,
        phone: "+919876543210",
      };

      const response = await request(app).post(apiPath).send(userData);

      verifySuccessResponse(response, 201);
      expect(response.body.data.phone).toBe(userData.phone);
    });
  });

  describe("GET /api/users - Get All Users", () => {
    it("should return empty list when no users exist", async () => {
      const response = await request(app).get(apiPath);

      verifySuccessResponse(response, 200);
      expect(response.body.count).toBe(0);
      expect(response.body.data).toEqual([]);
    });

    it("should return all users", async () => {
      const users = await createTestUsers(3);

      const response = await request(app).get(apiPath);

      verifySuccessResponse(response, 200);
      expect(response.body.count).toBe(3);
      expect(response.body.data.length).toBe(3);
    });

    it("should return users with all properties", async () => {
      await createTestUser(validUserData);

      const response = await request(app).get(apiPath);

      verifySuccessResponse(response, 200);
      const user = response.body.data[0];
      expect(user).toHaveProperty("id");
      expect(user).toHaveProperty("username");
      expect(user).toHaveProperty("firstName");
      expect(user).toHaveProperty("lastName");
      expect(user).toHaveProperty("email");
      expect(user).toHaveProperty("phone");
      expect(user).toHaveProperty("role");
      expect(user).toHaveProperty("status");
      expect(user).toHaveProperty("createdAt");
      expect(user).toHaveProperty("updatedAt");
    });

    it("should not return soft deleted users", async () => {
      const user1 = await createTestUser();
      const user2 = await createTestUser();
      await user1.destroy();

      const response = await request(app).get(apiPath);

      verifySuccessResponse(response, 200);
      expect(response.body.count).toBe(1);
      expect(response.body.data[0].id).toBe(user2.id);
    });

    it("should return fullName virtual field", async () => {
      await createTestUser({
        firstName: "John",
        lastName: "Doe",
      });

      const response = await request(app).get(apiPath);

      verifySuccessResponse(response, 200);
      expect(response.body.data[0].fullName).toBe("John Doe");
    });
  });

  describe("GET /api/users/:id - Get User by ID", () => {
    it("should return user by valid ID", async () => {
      const user = await createTestUser(validUserData);

      const response = await request(app).get(`${apiPath}/${user.id}`);

      verifySuccessResponse(response, 200);
      expect(response.body.data.id).toBe(user.id);
      expect(response.body.data.username).toBe(validUserData.username);
      expect(response.body.data.email).toBe(validUserData.email);
    });

    it("should return 404 for non-existent user", async () => {
      const response = await request(app).get(`${apiPath}/99999`);

      expect(response.status).toBe(404);
      verifyErrorResponse(response, 404);
    });

    it("should not return soft deleted user", async () => {
      const user = await createTestUser();
      await user.destroy();

      const response = await request(app).get(`${apiPath}/${user.id}`);

      expect(response.status).toBe(404);
    });

    it("should return user with fullName virtual field", async () => {
      const user = await createTestUser({
        firstName: "Jane",
        lastName: "Smith",
      });

      const response = await request(app).get(`${apiPath}/${user.id}`);

      verifySuccessResponse(response, 200);
      expect(response.body.data.fullName).toBe("Jane Smith");
    });

    it("should return user with all properties", async () => {
      const userData = {
        username: `user_${Date.now()}`,
        firstName: "Test",
        lastName: "User",
        email: `test_${Date.now()}@example.com`,
        phone: "1234567890",
        role: "manager",
        status: "Active",
      };
      const user = await createTestUser(userData);

      const response = await request(app).get(`${apiPath}/${user.id}`);

      verifySuccessResponse(response, 200);
      const responseUser = response.body.data;
      expect(responseUser.username).toBe(userData.username);
      expect(responseUser.firstName).toBe(userData.firstName);
      expect(responseUser.lastName).toBe(userData.lastName);
      expect(responseUser.email).toBe(userData.email);
      expect(responseUser.phone).toBe(userData.phone);
      expect(responseUser.role).toBe(userData.role);
      expect(responseUser.status).toBe(userData.status);
    });

    it("should handle invalid ID format gracefully", async () => {
      const response = await request(app).get(`${apiPath}/invalid-id`);

      // Should return 500 or 404 depending on implementation
      expect([404, 500]).toContain(response.status);
    });
  });

  describe("PUT /api/users/:id - Update User", () => {
    it("should update user with valid data", async () => {
      const user = await createTestUser();
      const updateData = {
        firstName: "UpdatedFirst",
        lastName: "UpdatedLast",
        phone: "9999999999",
        role: "admin",
      };

      const response = await request(app)
        .put(`${apiPath}/${user.id}`)
        .send(updateData);

      verifySuccessResponse(response, 200);
      expect(response.body.data.firstName).toBe(updateData.firstName);
      expect(response.body.data.lastName).toBe(updateData.lastName);
      expect(response.body.data.phone).toBe(updateData.phone);
      expect(response.body.data.role).toBe(updateData.role);
    });

    it("should return 404 when updating non-existent user", async () => {
      const response = await request(app)
        .put(`${apiPath}/99999`)
        .send({ firstName: "Updated" });

      expect(response.status).toBe(404);
    });

    it("should update partial fields", async () => {
      const user = await createTestUser({
        firstName: "Original",
        phone: "1111111111",
      });

      const response = await request(app)
        .put(`${apiPath}/${user.id}`)
        .send({ firstName: "Updated" });

      verifySuccessResponse(response, 200);
      expect(response.body.data.firstName).toBe("Updated");
      expect(response.body.data.phone).toBe("1111111111");
    });

    it("should not allow duplicate email on update", async () => {
      const user1 = await createTestUser();
      const user2 = await createTestUser();

      const response = await request(app)
        .put(`${apiPath}/${user2.id}`)
        .send({ email: user1.email });

      expect(response.status).toBe(400);
    });

    it("should not allow duplicate username on update", async () => {
      const user1 = await createTestUser();
      const user2 = await createTestUser();

      const response = await request(app)
        .put(`${apiPath}/${user2.id}`)
        .send({ username: user1.username });

      expect(response.status).toBe(400);
    });

    it("should update user status", async () => {
      const user = await createTestUser();

      const response = await request(app)
        .put(`${apiPath}/${user.id}`)
        .send({ status: "Inactive" });

      verifySuccessResponse(response, 200);
      expect(response.body.data.status).toBe("Inactive");
    });

    it("should validate email format on update", async () => {
      const user = await createTestUser();

      const response = await request(app)
        .put(`${apiPath}/${user.id}`)
        .send({ email: "invalid-email" });

      expect(response.status).toBe(400);
    });

    it("should not allow setting invalid role", async () => {
      const user = await createTestUser();

      const response = await request(app)
        .put(`${apiPath}/${user.id}`)
        .send({ role: "invalid_role" });

      expect(response.status).toBe(400);
    });

    it("should update user with all valid roles", async () => {
      const user = await createTestUser();
      const roles = ["admin", "driver", "manager", "user"];

      for (const role of roles) {
        const response = await request(app)
          .put(`${apiPath}/${user.id}`)
          .send({ role });

        verifySuccessResponse(response, 200);
        expect(response.body.data.role).toBe(role);
      }
    });

    it("should not allow setting empty username", async () => {
      const user = await createTestUser();

      const response = await request(app)
        .put(`${apiPath}/${user.id}`)
        .send({ username: "" });

      expect(response.status).toBe(400);
    });
  });

  describe("DELETE /api/users/:id - Delete User", () => {
    it("should soft delete user successfully", async () => {
      const user = await createTestUser();

      const response = await request(app).delete(`${apiPath}/${user.id}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty("success");
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe("User deleted successfully");
    });

    it("should return 404 when deleting non-existent user", async () => {
      const response = await request(app).delete(`${apiPath}/99999`);

      expect(response.status).toBe(404);
      verifyErrorResponse(response, 404);
    });

    it("should make deleted user unavailable in GET request", async () => {
      const user = await createTestUser();

      // Delete user
      await request(app).delete(`${apiPath}/${user.id}`);

      // Try to get deleted user
      const getResponse = await request(app).get(`${apiPath}/${user.id}`);

      expect(getResponse.status).toBe(404);
    });

    it("should not allow deleting already deleted user", async () => {
      const user = await createTestUser();

      // Delete once
      await request(app).delete(`${apiPath}/${user.id}`);

      // Try to delete again
      const response = await request(app).delete(`${apiPath}/${user.id}`);

      expect(response.status).toBe(404);
    });

    it("should exclude deleted user from getAllUsers", async () => {
      const user1 = await createTestUser();
      const user2 = await createTestUser();

      // Delete first user
      await request(app).delete(`${apiPath}/${user1.id}`);

      // Get all users
      const response = await request(app).get(apiPath);

      verifySuccessResponse(response, 200);
      expect(response.body.count).toBe(1);
      expect(response.body.data[0].id).toBe(user2.id);
    });
  });

  describe("Error Handling and Edge Cases", () => {
    it("should handle empty request body on POST", async () => {
      const response = await request(app).post(apiPath).send({});

      expect(response.status).toBe(400);
    });

    it("should handle malformed JSON", async () => {
      const response = await request(app)
        .post(apiPath)
        .set("Content-Type", "application/json")
        .send("invalid json");

      expect([400, 500]).toContain(response.status);
    });

    it("should handle very long strings gracefully", async () => {
      const userData = {
        username: `user_${Date.now()}`,
        firstName: "A".repeat(300),
        lastName: "Doe",
        email: `test_${Date.now()}@example.com`,
      };

      const response = await request(app).post(apiPath).send(userData);

      // Should reject with error due to string length exceeding VARCHAR(255)
      expect([400, 500]).toContain(response.status);
    });

    it("should handle null values in optional fields", async () => {
      const userData = {
        username: `user_${Date.now()}`,
        firstName: "John",
        lastName: "Doe",
        email: `test_${Date.now()}@example.com`,
        phone: null,
      };

      const response = await request(app).post(apiPath).send(userData);

      verifySuccessResponse(response, 201);
      expect(response.body.data.phone).toBeNull();
    });

    it("should handle special characters in fields", async () => {
      const userData = {
        username: `user_${Date.now()}`,
        firstName: "John's",
        lastName: "O\\Doe",
        email: `test+tag_${Date.now()}@example.com`,
        phone: "+91-9876-543-210",
      };

      const response = await request(app).post(apiPath).send(userData);

      verifySuccessResponse(response, 201);
      expect(response.body.data.firstName).toBe(userData.firstName);
    });
  });

  describe("Response Structure Consistency", () => {
    it("should return consistent success response structure for POST", async () => {
      const response = await request(app).post(apiPath).send(validUserData);

      expect(response.body).toHaveProperty("success", true);
      expect(response.body).toHaveProperty("data");
      expect(response.body.data).toHaveProperty("id");
    });

    it("should return consistent success response structure for GET (all)", async () => {
      await createTestUser();

      const response = await request(app).get(apiPath);

      expect(response.body).toHaveProperty("success", true);
      expect(response.body).toHaveProperty("count");
      expect(response.body).toHaveProperty("data");
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    it("should return consistent success response structure for GET (by id)", async () => {
      const user = await createTestUser();

      const response = await request(app).get(`${apiPath}/${user.id}`);

      expect(response.body).toHaveProperty("success", true);
      expect(response.body).toHaveProperty("data");
      expect(typeof response.body.data).toBe("object");
    });

    it("should return consistent success response structure for PUT", async () => {
      const user = await createTestUser();

      const response = await request(app)
        .put(`${apiPath}/${user.id}`)
        .send({ firstName: "Updated" });

      expect(response.body).toHaveProperty("success", true);
      expect(response.body).toHaveProperty("data");
    });

    it("should return consistent success response structure for DELETE", async () => {
      const user = await createTestUser();

      const response = await request(app).delete(`${apiPath}/${user.id}`);

      expect(response.body).toHaveProperty("success", true);
      expect(response.body).toHaveProperty("message");
    });
  });
});
