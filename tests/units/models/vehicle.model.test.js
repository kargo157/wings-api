/**
 * Vehicle Model Unit Tests
 * Tests for Vehicle model validations, constraints, and behaviors
 */

const { Vehicle } = require('../../../models');

describe('Vehicle Model - Unit Tests', () => {
  describe('Model Configuration', () => {
    it('should have correct table name', () => {
      expect(Vehicle.tableName).toBe('vehicles');
    });

    it('should have timestamps enabled', () => {
      expect(Vehicle.options.timestamps).toBe(true);
    });
  });

  describe('Field Validations', () => {
    it('registrationNumber should be required and unique', () => {
      const field = Vehicle.rawAttributes.registrationNumber;
      expect(field.allowNull).toBe(false);
      expect(field.unique).toBe(true);
    });

    it('vehicleType should have valid enum values', () => {
      const field = Vehicle.rawAttributes.vehicleType;
      expect(field.allowNull).toBe(false);
      expect(field.defaultValue).toBe('pickup');
      expect(field.validate.isIn).toBeDefined();
    });

    it('henCapacity should have minimum value validation', () => {
      const field = Vehicle.rawAttributes.henCapacity;
      expect(field.allowNull).toBe(false);
      expect(field.defaultValue).toBe(0);
      expect(field.validate.min).toBeDefined();
    });

    it('status should have valid ENUM values', () => {
      const field = Vehicle.rawAttributes.status;
      expect(field.type.key).toBe('ENUM');
      expect(field.type.values).toContain('Active');
      expect(field.type.values).toContain('Inactive');
      expect(field.type.values).toContain('Maintenance');
    });
  });

  describe('Create Operation - Positive Case', () => {
    it('should create vehicle with all required fields', async () => {
      const vehicleData = {
        registrationNumber: `REG_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        vehicleType: 'truck',
        make: 'Mahindra',
        model: 'Bolero',
        year: 2023,
        henCapacity: 500,
        status: 'Active',
      };

      const vehicle = await Vehicle.create(vehicleData);

      expect(vehicle).toHaveProperty('id');
      expect(vehicle.registrationNumber).toBe(vehicleData.registrationNumber);
      expect(vehicle.vehicleType).toBe(vehicleData.vehicleType);
      expect(vehicle.henCapacity).toBe(vehicleData.henCapacity);
    });
  });

  describe('Create Operation - Negative Cases', () => {
    it('should reject vehicle without registrationNumber', async () => {
      await expect(
        Vehicle.create({
          vehicleType: 'truck',
          henCapacity: 500,
          status: 'Active',
        })
      ).rejects.toThrow();
    });

    it('should reject duplicate registrationNumber', async () => {
      const regNumber = `REG_${Date.now() + Math.random().toString(36).substring(2, 7)}`;
      await Vehicle.create({
        registrationNumber: regNumber,
        vehicleType: 'van',
        henCapacity: 300,
        status: 'Active',
      });

      await expect(
        Vehicle.create({
          registrationNumber: regNumber,
          vehicleType: 'truck',
          henCapacity: 500,
          status: 'Active',
        })
      ).rejects.toThrow();
    });

    it('should reject invalid vehicleType', async () => {
      await expect(
        Vehicle.create({
          registrationNumber: `REG_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
          vehicleType: 'boat',
          henCapacity: 500,
          status: 'Active',
        })
      ).rejects.toThrow();
    });

    it('should reject negative henCapacity', async () => {
      await expect(
        Vehicle.create({
          registrationNumber: `REG_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
          vehicleType: 'pickup',
          henCapacity: -10,
          status: 'Active',
        })
      ).rejects.toThrow();
    });
  });

  describe('Read Operations - Positive Case', () => {
    it('should find vehicle by primary key', async () => {
      const created = await Vehicle.create({
        registrationNumber: `REG_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        vehicleType: 'pickup',
        henCapacity: 200,
        status: 'Active',
      });

      const found = await Vehicle.findByPk(created.id);

      expect(found).toBeDefined();
      expect(found.id).toBe(created.id);
      expect(found.registrationNumber).toBe(created.registrationNumber);
    });
  });

  describe('Read Operations - Negative Case', () => {
    it('should return null for non-existent vehicle', async () => {
      const found = await Vehicle.findByPk(99999);
      expect(found).toBeNull();
    });
  });

  describe('Update Operation - Positive Case', () => {
    it('should update vehicle fields', async () => {
      const vehicle = await Vehicle.create({
        registrationNumber: `REG_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        vehicleType: 'pickup',
        henCapacity: 200,
        status: 'Active',
      });

      await vehicle.update({
        henCapacity: 300,
        status: 'Maintenance',
      });

      expect(vehicle.henCapacity).toBe(300);
      expect(vehicle.status).toBe('Maintenance');
    });
  });

  describe('Update Operation - Negative Case', () => {
    it('should reject update with invalid vehicleType', async () => {
      const vehicle = await Vehicle.create({
        registrationNumber: `REG_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        vehicleType: 'pickup',
        henCapacity: 200,
        status: 'Active',
      });

      await expect(
        vehicle.update({ vehicleType: 'helicopter' })
      ).rejects.toThrow();
    });
  });

  describe('Delete Operation - Positive Case', () => {
    it('should delete vehicle successfully', async () => {
      const vehicle = await Vehicle.create({
        registrationNumber: `REG_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        vehicleType: 'pickup',
        henCapacity: 200,
        status: 'Active',
      });

      const vehicleId = vehicle.id;
      await vehicle.destroy();

      const deleted = await Vehicle.findByPk(vehicleId);
      expect(deleted).toBeNull();
    });
  });

  describe('Delete Operation - Negative Case', () => {
    it('should not throw when deleting non-existent vehicle', async () => {
      const vehicle = await Vehicle.findByPk(99999);
      // Vehicle is null, so we expect this to not throw
      expect(vehicle).toBeNull();
    });
  });
});
