/**
 * User Model Unit Tests
 * Tests for User model validations, constraints, and behaviors
 */

const { User } = require("../../../models");
const sequelize = require("../../../config/database");

describe("User Model - Unit Tests", () => {
  describe("Model Configuration", () => {
    it("should have correct table name", () => {
      expect(User.tableName).toBe("users");
    });

    it("should have timestamps enabled", () => {
      expect(User.options.timestamps).toBe(true);
    });

    it("should have paranoid mode enabled (soft deletes)", () => {
      expect(User.options.paranoid).toBe(true);
    });
  });

  describe("Field Validations", () => {
    it("id should be primary key with auto increment", () => {
      const idField = User.rawAttributes.id;
      expect(idField.primaryKey).toBe(true);
      expect(idField.autoIncrement).toBe(true);
      expect(idField.type.key).toBe("INTEGER");
    });

    it("username should be required and unique", () => {
      const usernameField = User.rawAttributes.username;
      expect(usernameField.allowNull).toBe(false);
      expect(usernameField.unique).toBe(true);
      expect(usernameField.validate.notEmpty).toBeDefined();
    });

    it("firstName and lastName should be required", () => {
      expect(User.rawAttributes.firstName.allowNull).toBe(false);
      expect(User.rawAttributes.lastName.allowNull).toBe(false);
    });

    it("email should be required, unique, and valid format", () => {
      const emailField = User.rawAttributes.email;
      expect(emailField.allowNull).toBe(false);
      expect(emailField.unique).toBe(true);
      expect(emailField.validate.isEmail).toBeDefined();
    });

    it("phone should be required", () => {
      expect(User.rawAttributes.phone.allowNull).toBe(false);
    });

    it("role should have default value 'user' with validation", () => {
      const roleField = User.rawAttributes.role;
      expect(roleField.allowNull).toBe(false);
      expect(roleField.defaultValue).toBe("user");
      expect(roleField.validate.isIn).toBeDefined();
    });

    it("status should default to 'Active' with valid values", () => {
      const statusField = User.rawAttributes.status;
      expect(statusField.allowNull).toBe(false);
      expect(statusField.defaultValue).toBe("Active");
      expect(statusField.type.key).toBe("ENUM");
      expect(statusField.type.values).toContain("Active");
      expect(statusField.type.values).toContain("Inactive");
    });
  });

  describe("Virtual Fields", () => {
    it("fullName should combine firstName and lastName", () => {
      const user = User.build({
        firstName: "John",
        lastName: "Doe",
      });
      expect(user.fullName).toBe("John Doe");
    });
  });

  describe("Model Constraints", () => {
    it("should enforce username uniqueness", async () => {
      const username = `unique_${Date.now() + Math.random().toString(36).substring(2, 7)}`;

      await User.create({
        username,
        firstName: "John",
        lastName: "Doe",
        email: `john_${Date.now() + Math.random().toString(36).substring(2, 7)}@example.com`,
        phone: "9876543210",
      });

      await expect(
        User.create({
          username,
          firstName: "Jane",
          lastName: "Smith",
          email: `jane_${Date.now() + Math.random().toString(36).substring(2, 7)}@example.com`,
          phone: "1234567890",
        }),
      ).rejects.toThrow();
    });

    it("should enforce email uniqueness", async () => {
      const email = `unique_${Date.now() + Math.random().toString(36).substring(2, 7)}@example.com`;

      await User.create({
        username: `user1_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        firstName: "John",
        lastName: "Doe",
        email,
        phone: "9876543210",
      });

      await expect(
        User.create({
          username: `user2_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
          firstName: "Jane",
          lastName: "Smith",
          email,
          phone: "1234567890",
        }),
      ).rejects.toThrow();
    });
  });

  describe("Create Operation", () => {
    it("should create user with all fields", async () => {
      const userData = {
        username: `testuser_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        firstName: "John",
        lastName: "Doe",
        email: `john_${Date.now() + Math.random().toString(36).substring(2, 7)}@example.com`,
        phone: "9876543210",
        role: "admin",
        status: "Active",
      };

      const user = await User.create(userData);

      expect(user).toHaveProperty("id");
      expect(user.username).toBe(userData.username);
      expect(user.firstName).toBe(userData.firstName);
      expect(user.lastName).toBe(userData.lastName);
      expect(user.email).toBe(userData.email);
      expect(user.phone).toBe(userData.phone);
      expect(user.role).toBe(userData.role);
      expect(user.status).toBe(userData.status);
    });

    it("should use default values for role and status", async () => {
      const user = await User.create({
        username: `testuser_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        firstName: "John",
        lastName: "Doe",
        email: `john_${Date.now() + Math.random().toString(36).substring(2, 7)}@example.com`,
        phone: "9876543210",
      });

      expect(user.role).toBe("user");
      expect(user.status).toBe("Active");
    });

    it("should reject user without phone", async () => {
      await expect(
        User.create({
          username: `testuser_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
          firstName: "John",
          lastName: "Doe",
          email: `john_${Date.now() + Math.random().toString(36).substring(2, 7)}@example.com`,
        }),
      ).rejects.toThrow();
    });
  });

  describe("Read Operations", () => {
    it("should find user by primary key", async () => {
      const created = await User.create({
        username: `testuser_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        firstName: "John",
        lastName: "Doe",
        email: `john_${Date.now() + Math.random().toString(36).substring(2, 7)}@example.com`,
        phone: "9876543210",
      });

      const found = await User.findByPk(created.id);

      expect(found).toBeDefined();
      expect(found.id).toBe(created.id);
    });

    it("should return null for non-existent user", async () => {
      const found = await User.findByPk(99999);
      expect(found).toBeNull();
    });

    it("should find all non-deleted users", async () => {
      await User.create({
        username: `user1_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        firstName: "John",
        lastName: "Doe",
        email: `john_${Date.now() + Math.random().toString(36).substring(2, 7)}@example.com`,
        phone: "9876543210",
      });

      const users = await User.findAll();
      expect(users.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe("Update Operation", () => {
    it("should update user fields", async () => {
      const user = await User.create({
        username: `testuser_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        firstName: "John",
        lastName: "Doe",
        email: `john_${Date.now() + Math.random().toString(36).substring(2, 7)}@example.com`,
        phone: "9876543210",
      });

      await user.update({
        firstName: "Jane",
        role: "admin",
      });

      expect(user.firstName).toBe("Jane");
      expect(user.role).toBe("admin");
    });
  });

  describe("Delete Operation (Soft Delete)", () => {
    it("should soft delete user", async () => {
      const user = await User.create({
        username: `testuser_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        firstName: "John",
        lastName: "Doe",
        email: `john_${Date.now() + Math.random().toString(36).substring(2, 7)}@example.com`,
        phone: "9876543210",
      });

      const userId = user.id;
      await user.destroy();

      const found = await User.findByPk(userId);
      expect(found).toBeNull();

      const foundWithDeleted = await User.findByPk(userId, {
        paranoid: false,
      });
      expect(foundWithDeleted).toBeDefined();
      expect(foundWithDeleted.deletedAt).not.toBeNull();
    });

    it("should exclude soft-deleted users from findAll by default", async () => {
      const user = await User.create({
        username: `testuser_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        firstName: "John",
        lastName: "Doe",
        email: `john_${Date.now() + Math.random().toString(36).substring(2, 7)}@example.com`,
        phone: "9876543210",
      });

      await user.destroy();

      const users = await User.findAll();
      const foundIds = users.map((u) => u.id);
      expect(foundIds).not.toContain(user.id);
    });

    it("should include soft-deleted users with paranoid: false", async () => {
      const user = await User.create({
        username: `testuser_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        firstName: "John",
        lastName: "Doe",
        email: `john_${Date.now() + Math.random().toString(36).substring(2, 7)}@example.com`,
        phone: "9876543210",
      });

      await user.destroy();

      const users = await User.findAll({ paranoid: false });
      const foundIds = users.map((u) => u.id);
      expect(foundIds).toContain(user.id);
    });
  });

  describe("Timestamps", () => {
    it("should have createdAt and updatedAt timestamps", async () => {
      const user = await User.create({
        username: `testuser_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        firstName: "John",
        lastName: "Doe",
        email: `john_${Date.now() + Math.random().toString(36).substring(2, 7)}@example.com`,
        phone: "9876543210",
      });

      expect(user.createdAt).toBeDefined();
      expect(user.createdAt instanceof Date).toBe(true);
      expect(user.updatedAt).toBeDefined();
      expect(user.updatedAt instanceof Date).toBe(true);
    });

    it("should set deletedAt timestamp on soft delete", async () => {
      const user = await User.create({
        username: `testuser_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        firstName: "John",
        lastName: "Doe",
        email: `john_${Date.now() + Math.random().toString(36).substring(2, 7)}@example.com`,
        phone: "9876543210",
      });

      expect(user.deletedAt).toBeNull();

      await user.destroy();

      const deletedUser = await User.findByPk(user.id, {
        paranoid: false,
      });

      expect(deletedUser.deletedAt).not.toBeNull();
      expect(deletedUser.deletedAt instanceof Date).toBe(true);
    });
  });

  describe("Validation Errors", () => {
    it("should reject user without username", async () => {
      await expect(
        User.create({
          firstName: "John",
          lastName: "Doe",
          email: `john_${Date.now() + Math.random().toString(36).substring(2, 7)}@example.com`,
        }),
      ).rejects.toThrow();
    });

    it("should reject user without email", async () => {
      await expect(
        User.create({
          username: `testuser_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
          firstName: "John",
          lastName: "Doe",
        }),
      ).rejects.toThrow();
    });

    it("should reject invalid email format", async () => {
      await expect(
        User.create({
          username: `testuser_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
          firstName: "John",
          lastName: "Doe",
          email: "invalid-email-format",
        }),
      ).rejects.toThrow();
    });
  });
});
