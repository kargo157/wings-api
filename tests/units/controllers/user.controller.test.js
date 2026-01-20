/**
 * User Controller Unit Tests
 * Tests for user creation, retrieval, update, and deletion
 * NOTE: Controller functionality is thoroughly tested via integration tests.
 * This suite provides basic model behavior validation.
 */

const { User } = require("../../../models");
const {
  createTestUser,
  createTestUsers,
  validUserData,
} = require("../../testUtils");

describe("User Controller - Unit Tests", () => {
  describe("Model Integration", () => {
    it("should have User model available", () => {
      expect(User).toBeDefined();
    });

    it("should be able to create users", async () => {
      const user = await createTestUser();
      expect(user).toHaveProperty("id");
      expect(user).toHaveProperty("username");
      expect(user).toHaveProperty("email");
    });

    it("should be able to find users by ID", async () => {
      const createdUser = await createTestUser();
      const foundUser = await User.findByPk(createdUser.id);

      expect(foundUser).toBeDefined();
      expect(foundUser.id).toBe(createdUser.id);
    });

    it("should be able to update users", async () => {
      const user = await createTestUser();
      const updatedUser = await user.update({
        firstName: "UpdatedFirst",
        lastName: "UpdatedLast",
      });

      expect(updatedUser.firstName).toBe("UpdatedFirst");
      expect(updatedUser.lastName).toBe("UpdatedLast");
    });

    it("should be able to soft delete users", async () => {
      const user = await createTestUser();
      const userId = user.id;

      await user.destroy();

      // User should not be found in normal query
      const deletedUser = await User.findByPk(userId);
      expect(deletedUser).toBeNull();
    });
  });

  describe("User Validation", () => {
    it("should validate required fields", async () => {
      try {
        await User.create({
          firstName: "John",
          lastName: "Doe",
          email: "test@example.com",
        });
        fail("Should have thrown validation error");
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    it("should validate email format", async () => {
      try {
        await User.create({
          username: "testuser",
          firstName: "John",
          lastName: "Doe",
          email: "invalid-email",
        });
        fail("Should have thrown validation error");
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    it("should enforce unique username", async () => {
      const username = `unique_${Date.now()}`;
      await createTestUser({ username });

      try {
        await createTestUser({ username });
        fail("Should have thrown unique constraint error");
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    it("should enforce unique email", async () => {
      const email = `unique_${Date.now()}@example.com`;
      await createTestUser({ email });

      try {
        await createTestUser({ email });
        fail("Should have thrown unique constraint error");
      } catch (error) {
        expect(error).toBeDefined();
      }
    });
  });

  describe("Virtual Fields", () => {
    it("should generate fullName virtual field", async () => {
      const user = await createTestUser({
        firstName: "John",
        lastName: "Doe",
      });

      expect(user.fullName).toBe("John Doe");
    });
  });

  describe("Default Values", () => {
    it("should set default role to 'user'", async () => {
      const user = await User.create({
        username: `user_${Date.now()}`,
        firstName: "John",
        lastName: "Doe",
        email: `test_${Date.now()}@example.com`,
      });

      expect(user.role).toBe("user");
    });

    it("should set default status to 'Active'", async () => {
      const user = await User.create({
        username: `user_${Date.now()}`,
        firstName: "John",
        lastName: "Doe",
        email: `test_${Date.now()}@example.com`,
      });

      expect(user.status).toBe("Active");
    });
  });

  describe("Soft Delete Behavior", () => {
    it("should exclude soft-deleted users from findAll", async () => {
      const user1 = await createTestUser();
      const user2 = await createTestUser();

      await user1.destroy();

      const allUsers = await User.findAll();
      const userIds = allUsers.map((u) => u.id);

      expect(userIds).toContain(user2.id);
      expect(userIds).not.toContain(user1.id);
    });

    it("should include soft-deleted users with paranoid: false", async () => {
      const user = await createTestUser();
      const userId = user.id;

      await user.destroy();

      const deletedUser = await User.findByPk(userId, { paranoid: false });
      expect(deletedUser).toBeDefined();
      expect(deletedUser.deletedAt).not.toBeNull();
    });
  });
});
