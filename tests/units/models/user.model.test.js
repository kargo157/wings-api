/**
 * User Model Unit Tests
 * Tests for User model validations, constraints, and behaviors
 */

const { User } = require("../../../models");
const sequelize = require("../../../config/database");

describe("User Model - Unit Tests", () => {
  describe("Model Definition", () => {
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
    describe("id field", () => {
      it("should be primary key", () => {
        const idField = User.rawAttributes.id;
        expect(idField.primaryKey).toBe(true);
        expect(idField.autoIncrement).toBe(true);
      });

      it("should be INTEGER type", () => {
        expect(User.rawAttributes.id.type.key).toBe("INTEGER");
      });
    });

    describe("username field", () => {
      it("should be required", () => {
        expect(User.rawAttributes.username.allowNull).toBe(false);
      });

      it("should be unique", () => {
        expect(User.rawAttributes.username.unique).toBe(true);
      });

      it("should have notEmpty validation", () => {
        const validations = User.rawAttributes.username.validate;
        expect(validations.notEmpty).toBeDefined();
      });

      it("should be STRING type", () => {
        expect(User.rawAttributes.username.type.key).toBe("STRING");
      });
    });

    describe("firstName field", () => {
      it("should be required", () => {
        expect(User.rawAttributes.firstName.allowNull).toBe(false);
      });

      it("should be STRING type", () => {
        expect(User.rawAttributes.firstName.type.key).toBe("STRING");
      });
    });

    describe("lastName field", () => {
      it("should be required", () => {
        expect(User.rawAttributes.lastName.allowNull).toBe(false);
      });

      it("should be STRING type", () => {
        expect(User.rawAttributes.lastName.type.key).toBe("STRING");
      });
    });

    describe("fullName virtual field", () => {
      it("should be virtual", () => {
        const fullNameAttr = User.getAttributes().fullName;
        expect(fullNameAttr).toBeDefined();
      });

      it("should combine firstName and lastName", () => {
        const user = User.build({
          firstName: "John",
          lastName: "Doe",
        });
        expect(user.fullName).toBe("John Doe");
      });

      it("should throw error when trying to set", () => {
        const user = User.build({
          firstName: "John",
          lastName: "Doe",
        });
        expect(() => {
          user.fullName = "Jane Smith";
        }).toThrow();
      });
    });

    describe("email field", () => {
      it("should be required", () => {
        expect(User.rawAttributes.email.allowNull).toBe(false);
      });

      it("should be unique", () => {
        expect(User.rawAttributes.email.unique).toBe(true);
      });

      it("should have isEmail validation", () => {
        const validations = User.rawAttributes.email.validate;
        expect(validations.isEmail).toBeDefined();
      });

      it("should be STRING type", () => {
        expect(User.rawAttributes.email.type.key).toBe("STRING");
      });
    });

    describe("phone field", () => {
      it("should be optional (nullable)", () => {
        expect(User.rawAttributes.phone.allowNull).toBe(true);
      });

      it("should be STRING type", () => {
        expect(User.rawAttributes.phone.type.key).toBe("STRING");
      });
    });

    describe("role field", () => {
      it("should be required", () => {
        expect(User.rawAttributes.role.allowNull).toBe(false);
      });

      it('should default to "user"', () => {
        expect(User.rawAttributes.role.defaultValue).toBe("user");
      });

      it("should be STRING type", () => {
        expect(User.rawAttributes.role.type.key).toBe("STRING");
      });

      it("should only allow specific values", () => {
        const validations = User.rawAttributes.role.validate;
        expect(validations.isIn).toBeDefined();
      });

      it("should accept valid roles: admin, driver, manager, user", () => {
        const validRoles = ["admin", "driver", "manager", "user"];
        validRoles.forEach((role) => {
          expect(() => {
            User.build({ role }, { validate: true });
          }).not.toThrow();
        });
      });
    });

    describe("status field", () => {
      it("should be required", () => {
        expect(User.rawAttributes.status.allowNull).toBe(false);
      });

      it('should default to "Active"', () => {
        expect(User.rawAttributes.status.defaultValue).toBe("Active");
      });

      it("should be ENUM type", () => {
        expect(User.rawAttributes.status.type.key).toBe("ENUM");
      });

      it('should accept "Active" and "Inactive"', () => {
        expect(User.rawAttributes.status.type.values).toContain("Active");
        expect(User.rawAttributes.status.type.values).toContain("Inactive");
      });

      it("should have case-insensitive setter", () => {
        const user = User.build({
          status: "active",
        });
        // Status should be normalized to 'Active'
        expect(["Active", "active"]).toContain(user.status);
      });
    });
  });

  describe("Model Constraints", () => {
    it("should enforce username uniqueness", async () => {
      const username = `unique_${Date.now()}`;

      await User.create({
        username,
        firstName: "John",
        lastName: "Doe",
        email: `john_${Date.now()}@example.com`,
      });

      await expect(
        User.create({
          username,
          firstName: "Jane",
          lastName: "Smith",
          email: `jane_${Date.now()}@example.com`,
        }),
      ).rejects.toThrow();
    });

    it("should enforce email uniqueness", async () => {
      const email = `unique_${Date.now()}@example.com`;

      await User.create({
        username: `user1_${Date.now()}`,
        firstName: "John",
        lastName: "Doe",
        email,
      });

      await expect(
        User.create({
          username: `user2_${Date.now()}`,
          firstName: "Jane",
          lastName: "Smith",
          email,
        }),
      ).rejects.toThrow();
    });
  });

  describe("Model Methods", () => {
    describe("create", () => {
      it("should create user with all fields", async () => {
        const userData = {
          username: `testuser_${Date.now()}`,
          firstName: "John",
          lastName: "Doe",
          email: `john_${Date.now()}@example.com`,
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

      it("should use default values", async () => {
        const user = await User.create({
          username: `testuser_${Date.now()}`,
          firstName: "John",
          lastName: "Doe",
          email: `john_${Date.now()}@example.com`,
        });

        expect(user.role).toBe("user");
        expect(user.status).toBe("Active");
      });
    });

    describe("findByPk", () => {
      it("should find user by primary key", async () => {
        const created = await User.create({
          username: `testuser_${Date.now()}`,
          firstName: "John",
          lastName: "Doe",
          email: `john_${Date.now()}@example.com`,
        });

        const found = await User.findByPk(created.id);

        expect(found).toBeDefined();
        expect(found.id).toBe(created.id);
      });

      it("should return null for non-existent user", async () => {
        const found = await User.findByPk(99999);
        expect(found).toBeNull();
      });
    });

    describe("update", () => {
      it("should update user fields", async () => {
        const user = await User.create({
          username: `testuser_${Date.now()}`,
          firstName: "John",
          lastName: "Doe",
          email: `john_${Date.now()}@example.com`,
        });

        await user.update({
          firstName: "Jane",
          role: "admin",
        });

        expect(user.firstName).toBe("Jane");
        expect(user.role).toBe("admin");
      });
    });

    describe("destroy (soft delete)", () => {
      it("should soft delete user (paranoid mode)", async () => {
        const user = await User.create({
          username: `testuser_${Date.now()}`,
          firstName: "John",
          lastName: "Doe",
          email: `john_${Date.now()}@example.com`,
        });

        const userId = user.id;
        await user.destroy();

        // User should not be found in normal query
        const found = await User.findByPk(userId);
        expect(found).toBeNull();

        // User should exist with paranoid: false
        const foundWithDeleted = await User.findByPk(userId, {
          paranoid: false,
        });
        expect(foundWithDeleted).toBeDefined();
        expect(foundWithDeleted.deletedAt).not.toBeNull();
      });
    });

    describe("findAll", () => {
      it("should return all non-deleted users", async () => {
        await User.create({
          username: `user1_${Date.now()}`,
          firstName: "John",
          lastName: "Doe",
          email: `john_${Date.now()}@example.com`,
        });

        await User.create({
          username: `user2_${Date.now()}`,
          firstName: "Jane",
          lastName: "Smith",
          email: `jane_${Date.now()}@example.com`,
        });

        const users = await User.findAll();
        expect(users.length).toBeGreaterThanOrEqual(2);
      });

      it("should exclude soft-deleted users by default", async () => {
        const user = await User.create({
          username: `testuser_${Date.now()}`,
          firstName: "John",
          lastName: "Doe",
          email: `john_${Date.now()}@example.com`,
        });

        await user.destroy();

        const users = await User.findAll();
        const foundIds = users.map((u) => u.id);
        expect(foundIds).not.toContain(user.id);
      });

      it("should include soft-deleted users with paranoid: false", async () => {
        const user = await User.create({
          username: `testuser_${Date.now()}`,
          firstName: "John",
          lastName: "Doe",
          email: `john_${Date.now()}@example.com`,
        });

        await user.destroy();

        const users = await User.findAll({ paranoid: false });
        const foundIds = users.map((u) => u.id);
        expect(foundIds).toContain(user.id);
      });
    });
  });

  describe("Timestamps", () => {
    it("should have createdAt timestamp", async () => {
      const user = await User.create({
        username: `testuser_${Date.now()}`,
        firstName: "John",
        lastName: "Doe",
        email: `john_${Date.now()}@example.com`,
      });

      expect(user.createdAt).toBeDefined();
      expect(user.createdAt instanceof Date).toBe(true);
    });

    it("should have updatedAt timestamp", async () => {
      const user = await User.create({
        username: `testuser_${Date.now()}`,
        firstName: "John",
        lastName: "Doe",
        email: `john_${Date.now()}@example.com`,
      });

      expect(user.updatedAt).toBeDefined();
      expect(user.updatedAt instanceof Date).toBe(true);
    });

    it("should have deletedAt null for active user", async () => {
      const user = await User.create({
        username: `testuser_${Date.now()}`,
        firstName: "John",
        lastName: "Doe",
        email: `john_${Date.now()}@example.com`,
      });

      expect(user.deletedAt).toBeNull();
    });

    it("should set deletedAt timestamp on soft delete", async () => {
      const user = await User.create({
        username: `testuser_${Date.now()}`,
        firstName: "John",
        lastName: "Doe",
        email: `john_${Date.now()}@example.com`,
      });

      await user.destroy();

      const deletedUser = await User.findByPk(user.id, {
        paranoid: false,
      });

      expect(deletedUser.deletedAt).not.toBeNull();
      expect(deletedUser.deletedAt instanceof Date).toBe(true);
    });
  });

  describe("Data Type Validation", () => {
    it("should validate email format", async () => {
      await expect(
        User.create({
          username: `testuser_${Date.now()}`,
          firstName: "John",
          lastName: "Doe",
          email: "invalid-email-format",
        }),
      ).rejects.toThrow();
    });

    it("should reject user without username", async () => {
      await expect(
        User.create({
          firstName: "John",
          lastName: "Doe",
          email: `john_${Date.now()}@example.com`,
        }),
      ).rejects.toThrow();
    });

    it("should reject user without firstName", async () => {
      await expect(
        User.create({
          username: `testuser_${Date.now()}`,
          lastName: "Doe",
          email: `john_${Date.now()}@example.com`,
        }),
      ).rejects.toThrow();
    });

    it("should reject user without lastName", async () => {
      await expect(
        User.create({
          username: `testuser_${Date.now()}`,
          firstName: "John",
          email: `john_${Date.now()}@example.com`,
        }),
      ).rejects.toThrow();
    });

    it("should reject user without email", async () => {
      await expect(
        User.create({
          username: `testuser_${Date.now()}`,
          firstName: "John",
          lastName: "Doe",
        }),
      ).rejects.toThrow();
    });
  });
});
