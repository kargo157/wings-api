/**
 * Delivery Model Unit Tests
 * Tests for Delivery model validations, constraints, and behaviors
 */

const { Delivery } = require('../../../models');

describe('Delivery Model - Unit Tests', () => {
  describe('Model Configuration', () => {
    it('should have correct table name', () => {
      expect(Delivery.tableName).toBe('deliveries');
    });

    it('should have timestamps enabled', () => {
      expect(Delivery.options.timestamps).toBe(true);
    });
  });

  describe('Field Validations', () => {
    it('id should be UUID', () => {
      const field = Delivery.rawAttributes.id;
      expect(field.primaryKey).toBe(true);
      expect(field.type.key).toBe('UUID');
    });

    it('henDeliveries should have default empty array', () => {
      const field = Delivery.rawAttributes.henDeliveries;
      expect(field.allowNull).toBe(true);
      expect(field.defaultValue).toEqual([]);
    });

    it('status should have default Completed', () => {
      const field = Delivery.rawAttributes.status;
      expect(field.defaultValue).toBe('Completed');
    });
  });

  describe('Create Operation - Positive Case', () => {
    it('should create delivery with valid data', async () => {
      const data = {
        henDeliveries: [{ type: 'A', quantity: 100 }],
        status: 'Completed',
      };

      const delivery = await Delivery.create(data);

      expect(delivery).toHaveProperty('id');
      expect(delivery.status).toBe('Completed');
    });
  });

  describe('Create Operation - Negative Cases', () => {
    it('should create delivery with minimal data', async () => {
      const delivery = await Delivery.create({});

      expect(delivery).toHaveProperty('id');
      expect(delivery.henDeliveries).toEqual([]);
      expect(delivery.status).toBe('Completed');
    });
  });

  describe('Read Operations - Positive Case', () => {
    it('should find delivery by primary key', async () => {
      const created = await Delivery.create({
        status: 'Completed',
      });

      const found = await Delivery.findByPk(created.id);

      expect(found).toBeDefined();
      expect(found.id).toBe(created.id);
    });
  });

  describe('Read Operations - Negative Case', () => {
    it('should return null for non-existent delivery', async () => {
      const found = await Delivery.findByPk(
        '00000000-0000-0000-0000-000000000000'
      );
      expect(found).toBeNull();
    });
  });

  describe('Update Operation - Positive Case', () => {
    it('should update delivery fields', async () => {
      const delivery = await Delivery.create({
        status: 'Pending',
      });

      await delivery.update({
        status: 'Completed',
      });

      expect(delivery.status).toBe('Completed');
    });
  });

  describe('Delete Operation - Positive Case', () => {
    it('should delete delivery successfully', async () => {
      const delivery = await Delivery.create({});

      const id = delivery.id;
      await delivery.destroy();

      const deleted = await Delivery.findByPk(id);
      expect(deleted).toBeNull();
    });
  });

  describe('JSON Field Operations', () => {
    it('should store and retrieve JSON data in henDeliveries', async () => {
      const henData = [
        { type: 'A', quantity: 100, price: 50.0 },
        { type: 'B', quantity: 50, price: 75.0 },
      ];

      const delivery = await Delivery.create({
        henDeliveries: henData,
      });

      const retrieved = await Delivery.findByPk(delivery.id);
      expect(retrieved.henDeliveries).toEqual(henData);
    });
  });
});
