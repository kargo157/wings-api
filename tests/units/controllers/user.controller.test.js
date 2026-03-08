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
  getValidUserData,
} = require("../../testUtils");

describe("User Controller - Unit Tests", () => {
  describe("User CRUD Operations", () => {
    it("should create a user with valid data", async () => {
      const user = await createTestUser();
      expect(user).toHaveProperty("id");
      expect(user).toHaveProperty("username");
      expect(user).toHaveProperty("email");
      expect(user.role).toBe("user");
      expect(user.status).toBe("Active");
    });

    it("should find user by ID", async () => {
      const createdUser = await createTestUser();
      const foundUser = await User.findByPk(createdUser.id);

      expect(foundUser).toBeDefined();
      expect(foundUser.id).toBe(createdUser.id);
      expect(foundUser.username).toBe(createdUser.username);
    });

    it("should update user fields", async () => {
      const user = await createTestUser();
      const updatedUser = await user.update({
        firstName: "UpdatedFirst",
        role: "admin",
      });

      expect(updatedUser.firstName).toBe("UpdatedFirst");
      expect(updatedUser.role).toBe("admin");
    });

    it("should soft delete user", async () => {
      const user = await createTestUser();
      const userId = user.id;

      await user.destroy();

      const deletedUser = await User.findByPk(userId);
      expect(deletedUser).toBeNull();
    });
  });

  describe("User Validation", () => {
    it("should reject user with missing required fields", async () => {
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

    it("should reject invalid email format", async () => {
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
      const username = `unique_${Date.now() + Math.random().toString(36).substring(2, 7)}`;
      await createTestUser({ username });

      try {
        await createTestUser({ username });
        fail("Should have thrown unique constraint error");
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    it("should enforce unique email", async () => {
      const email = `unique_${Date.now() + Math.random().toString(36).substring(2, 7)}@example.com`;
      await createTestUser({ email });

      try {
        await createTestUser({ email });
        fail("Should have thrown unique constraint error");
      } catch (error) {
        expect(error).toBeDefined();
      }
    });
  });

  describe("Virtual Fields and Defaults", () => {
    it("should generate fullName virtual field", async () => {
      const user = await createTestUser({
        firstName: "John",
        lastName: "Doe",
      });

      expect(user.fullName).toBe("John Doe");
    });

    it("should set default role to 'user'", async () => {
      const user = await User.create({
        username: `user_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        firstName: "John",
        lastName: "Doe",
        email: `test_${Date.now() + Math.random().toString(36).substring(2, 7)}@example.com`,
        phone: "9876543210",
      });

      expect(user.role).toBe("user");
    });

    it("should set default status to 'Active'", async () => {
      const user = await User.create({
        username: `user_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        firstName: "John",
        lastName: "Doe",
        email: `test_${Date.now() + Math.random().toString(36).substring(2, 7)}@example.com`,
        phone: "9876543210",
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
