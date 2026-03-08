/**
 * HenType Model Unit Tests
 * Tests for HenType model validations, constraints, and behaviors
 */

const { HenType } = require('../../../models');

describe('HenType Model - Unit Tests', () => {
  describe('Model Configuration', () => {
    it('should have correct table name', () => {
      expect(HenType.tableName).toBe('hen_types');
    });

    it('should have timestamps enabled', () => {
      expect(HenType.options.timestamps).toBe(true);
    });
  });

  describe('Field Validations', () => {
    it('code should be required and unique', () => {
      const field = HenType.rawAttributes.code;
      expect(field.allowNull).toBe(false);
      expect(field.unique).toBe(true);
      expect(field.validate.notEmpty).toBeDefined();
    });

    it('name should be required', () => {
      const field = HenType.rawAttributes.name;
      expect(field.allowNull).toBe(false);
    });

    it('description should be optional', () => {
      const field = HenType.rawAttributes.description;
      expect(field.allowNull).toBe(true);
    });
  });

  describe('Create Operation - Positive Case', () => {
    it('should create hen type with required fields', async () => {
      const data = {
        code: `HT_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        name: 'Rhode Island Red',
        description: 'A dual-purpose chicken breed',
      };

      const henType = await HenType.create(data);

      expect(henType).toHaveProperty('id');
      expect(henType.code).toBe(data.code);
      expect(henType.name).toBe(data.name);
      expect(henType.description).toBe(data.description);
    });
  });

  describe('Create Operation - Negative Cases', () => {
    it('should reject hen type without code', async () => {
      await expect(
        HenType.create({
          name: 'Leghorn',
        })
      ).rejects.toThrow();
    });

    it('should reject hen type without name', async () => {
      await expect(
        HenType.create({
          code: `HT_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        })
      ).rejects.toThrow();
    });

    it('should reject duplicate code', async () => {
      const code = `HT_${Date.now() + Math.random().toString(36).substring(2, 7)}`;
      await HenType.create({
        code,
        name: 'Breed 1',
      });

      await expect(
        HenType.create({
          code,
          name: 'Breed 2',
        })
      ).rejects.toThrow();
    });

    it('should reject empty code', async () => {
      await expect(
        HenType.create({
          code: '',
          name: 'Brahma',
        })
      ).rejects.toThrow();
    });
  });

  describe('Read Operations - Positive Case', () => {
    it('should find hen type by primary key', async () => {
      const created = await HenType.create({
        code: `HT_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        name: 'Wyandotte',
      });

      const found = await HenType.findByPk(created.id);

      expect(found).toBeDefined();
      expect(found.id).toBe(created.id);
      expect(found.code).toBe(created.code);
    });
  });

  describe('Read Operations - Negative Case', () => {
    it('should return null for non-existent hen type', async () => {
      const found = await HenType.findByPk(99999);
      expect(found).toBeNull();
    });
  });

  describe('Update Operation - Positive Case', () => {
    it('should update hen type fields', async () => {
      const henType = await HenType.create({
        code: `HT_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        name: 'Sussex',
        description: 'Old description',
      });

      await henType.update({
        name: 'Updated Sussex',
        description: 'Updated description',
      });

      expect(henType.name).toBe('Updated Sussex');
      expect(henType.description).toBe('Updated description');
    });
  });

  describe('Update Operation - Negative Case', () => {
    it('should reject update with duplicate code', async () => {
      const code1 = `HT_${Date.now() + Math.random().toString(36).substring(2, 7)}`;
      const code2 = `HT_${Date.now() + Math.random().toString(36).substring(2, 7) + 1}`;

      const henType1 = await HenType.create({
        code: code1,
        name: 'Type 1',
      });

      await HenType.create({
        code: code2,
        name: 'Type 2',
      });

      await expect(henType1.update({ code: code2 })).rejects.toThrow();
    });
  });

  describe('Delete Operation - Positive Case', () => {
    it('should delete hen type successfully', async () => {
      const henType = await HenType.create({
        code: `HT_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        name: 'Australorp',
      });

      const id = henType.id;
      await henType.destroy();

      const deleted = await HenType.findByPk(id);
      expect(deleted).toBeNull();
    });
  });

  describe('Delete Operation - Negative Case', () => {
    it('should not throw when finding already deleted item', async () => {
      const henType = await HenType.create({
        code: `HT_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        name: 'Cochin',
      });

      await henType.destroy();

      const found = await HenType.findByPk(henType.id);
      expect(found).toBeNull();
    });
  });
});
