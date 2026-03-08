/**
 * Shop Model Unit Tests
 * Tests for Shop model validations, constraints, and behaviors
 */

const { Shop } = require('../../../models');

describe('Shop Model - Unit Tests', () => {
  describe('Model Configuration', () => {
    it('should have correct table name', () => {
      expect(Shop.tableName).toBe('shops');
    });

    it('should have timestamps enabled', () => {
      expect(Shop.options.timestamps).toBe(true);
    });
  });

  describe('Field Validations', () => {
    it('code should be required and unique', () => {
      const field = Shop.rawAttributes.code;
      expect(field.allowNull).toBe(false);
      expect(field.unique).toBe(true);
    });

    it('name should be required', () => {
      const field = Shop.rawAttributes.name;
      expect(field.allowNull).toBe(false);
    });

    it('status should have default value Active', () => {
      const field = Shop.rawAttributes.status;
      expect(field.allowNull).toBe(false);
      expect(field.defaultValue).toBe('Active');
    });

    it('discountPrice should have default value 0', () => {
      const field = Shop.rawAttributes.discountPrice;
      expect(field.defaultValue).toBe(0);
    });
  });

  describe('Create Operation - Positive Case', () => {
    it('should create shop with required fields', async () => {
      const data = {
        code: `SHOP_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        name: 'Main Market',
        owner: 'John Doe',
        phoneNumber: '9876543210',
        location: 'Downtown',
        status: 'Active',
        discountPrice: 10.5,
      };

      const shop = await Shop.create(data);

      expect(shop).toHaveProperty('id');
      expect(shop.code).toBe(data.code);
      expect(shop.name).toBe(data.name);
      expect(shop.status).toBe('Active');
    });
  });

  describe('Create Operation - Negative Cases', () => {
    it('should reject shop without code', async () => {
      await expect(
        Shop.create({
          name: 'Shop Name',
        })
      ).rejects.toThrow();
    });

    it('should reject shop without name', async () => {
      await expect(
        Shop.create({
          code: `SHOP_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        })
      ).rejects.toThrow();
    });

    it('should reject duplicate code', async () => {
      const code = `SHOP_${Date.now() + Math.random().toString(36).substring(2, 7)}`;
      await Shop.create({
        code,
        name: 'Shop 1',
      });

      await expect(
        Shop.create({
          code,
          name: 'Shop 2',
        })
      ).rejects.toThrow();
    });

    it('should reject empty code', async () => {
      await expect(
        Shop.create({
          code: '',
          name: 'Shop Name',
        })
      ).rejects.toThrow();
    });
  });

  describe('Read Operations - Positive Case', () => {
    it('should find shop by primary key', async () => {
      const created = await Shop.create({
        code: `SHOP_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        name: 'Retail Shop',
        location: 'City Center',
      });

      const found = await Shop.findByPk(created.id);

      expect(found).toBeDefined();
      expect(found.id).toBe(created.id);
      expect(found.code).toBe(created.code);
    });
  });

  describe('Read Operations - Negative Case', () => {
    it('should return null for non-existent shop', async () => {
      const found = await Shop.findByPk(99999);
      expect(found).toBeNull();
    });
  });

  describe('Update Operation - Positive Case', () => {
    it('should update shop fields', async () => {
      const shop = await Shop.create({
        code: `SHOP_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        name: 'Original Name',
        status: 'Active',
        discountPrice: 5.0,
      });

      await shop.update({
        name: 'Updated Name',
        discountPrice: 15.75,
        status: 'Inactive',
      });

      expect(shop.name).toBe('Updated Name');
      expect(shop.discountPrice).toBe(15.75);
      expect(shop.status).toBe('Inactive');
    });
  });

  describe('Update Operation - Negative Case', () => {
    it('should reject update with duplicate code', async () => {
      const code1 = `SHOP_${Date.now() + Math.random().toString(36).substring(2, 7)}`;
      const code2 = `SHOP_${Date.now() + Math.random().toString(36).substring(2, 7) + 1}`;

      const shop1 = await Shop.create({
        code: code1,
        name: 'Shop 1',
      });

      await Shop.create({
        code: code2,
        name: 'Shop 2',
      });

      await expect(shop1.update({ code: code2 })).rejects.toThrow();
    });
  });

  describe('Delete Operation - Positive Case', () => {
    it('should delete shop successfully', async () => {
      const shop = await Shop.create({
        code: `SHOP_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        name: 'Delete Me Shop',
      });

      const id = shop.id;
      await shop.destroy();

      const deleted = await Shop.findByPk(id);
      expect(deleted).toBeNull();
    });
  });

  describe('Delete Operation - Negative Case', () => {
    it('should not find shop after deletion', async () => {
      const shop = await Shop.create({
        code: `SHOP_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        name: 'Temporary Shop',
      });

      await shop.destroy();

      const found = await Shop.findByPk(shop.id);
      expect(found).toBeNull();
    });
  });
});
