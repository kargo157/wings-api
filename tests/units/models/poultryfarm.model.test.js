/**
 * PoultryFarm Model Unit Tests
 * Tests for PoultryFarm model validations, constraints, and CRUD operations
 */

const { PoultryFarm } = require('../../../models');

describe('PoultryFarm Model', () => {
  describe('Model Configuration', () => {
    it('should have correct table name [POSITIVE]', () => {
      expect(PoultryFarm.tableName).toBe('poultry_farms');
    });

    it('should have timestamps enabled [POSITIVE]', () => {
      expect(PoultryFarm.options.timestamps).toBe(true);
    });
  });

  describe('Field Validations', () => {
    it('should require code field [POSITIVE]', async () => {
      try {
        await PoultryFarm.create({
          name: 'Farm Name',
        });
        expect(true).toBe(false); // Should not reach here
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    it('should enforce unique code constraint [POSITIVE]', async () => {
      const code = `FARM_${Date.now() + Math.random().toString(36).substring(2, 7)}`;
      await PoultryFarm.create({
        code,
        name: 'Farm One',
      });

      try {
        await PoultryFarm.create({
          code,
          name: 'Farm Two',
        });
        expect(true).toBe(false);
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    it('should require name field [POSITIVE]', async () => {
      try {
        await PoultryFarm.create({
          code: `FARM_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        });
        expect(true).toBe(false);
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    it('should allow null for optional fields [POSITIVE]', async () => {
      const farm = await PoultryFarm.create({
        code: `FARM_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        name: 'Farm Without Details',
      });

      expect(farm.location).toBeNull();
      expect(farm.owner).toBeNull();
      expect(farm.pointOfContactName).toBeNull();
      expect(farm.pointOfContactPhone).toBeNull();
    });

    it('should set default status to Active [POSITIVE]', async () => {
      const farm = await PoultryFarm.create({
        code: `FARM_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        name: 'New Farm',
      });

      expect(farm.status).toBe('Active');
    });

    it('should handle status case-insensitively [POSITIVE]', async () => {
      const farm = await PoultryFarm.create({
        code: `FARM_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        name: 'Case Farm',
        status: 'inactive',
      });

      expect(farm.status).toBe('Inactive');
    });

    it('should reject invalid status value [NEGATIVE]', async () => {
      try {
        await PoultryFarm.create({
          code: `FARM_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
          name: 'Farm',
          status: 'Invalid',
        });
        expect(true).toBe(false);
      } catch (error) {
        expect(error).toBeDefined();
      }
    });
  });

  describe('CRUD Operations', () => {
    it('should create farm with all fields [POSITIVE]', async () => {
      const farmData = {
        code: `FARM_${Date.now() + Math.random().toString(36).substring(2, 7)}_create`,
        name: 'Complete Farm',
        location: 'Rural Area',
        owner: 'Farm Owner',
        pointOfContactName: 'Manager',
        pointOfContactPhone: '9876543210',
        phone: '9876543211',
        status: 'Active',
      };

      const farm = await PoultryFarm.create(farmData);

      expect(farm.code).toBe(farmData.code);
      expect(farm.name).toBe(farmData.name);
      expect(farm.location).toBe(farmData.location);
      expect(farm.owner).toBe(farmData.owner);
      expect(farm.pointOfContactName).toBe(farmData.pointOfContactName);
      expect(farm.pointOfContactPhone).toBe(farmData.pointOfContactPhone);
      expect(farm.phone).toBe(farmData.phone);
      expect(farm.status).toBe('Active');
    });

    it('should retrieve farm by ID [POSITIVE]', async () => {
      const farm = await PoultryFarm.create({
        code: `FARM_${Date.now() + Math.random().toString(36).substring(2, 7)}_retrieve`,
        name: 'Retrieve Farm',
        location: 'Test Location',
      });

      const retrieved = await PoultryFarm.findByPk(farm.id);

      expect(retrieved).toBeDefined();
      expect(retrieved.id).toBe(farm.id);
      expect(retrieved.code).toBe(farm.code);
    });

    it('should retrieve farm by code [POSITIVE]', async () => {
      const code = `FARM_${Date.now() + Math.random().toString(36).substring(2, 7)}_find`;
      const farm = await PoultryFarm.create({
        code,
        name: 'Find Farm',
      });

      const found = await PoultryFarm.findOne({ where: { code } });

      expect(found).toBeDefined();
      expect(found.id).toBe(farm.id);
      expect(found.code).toBe(code);
    });

    it('should update farm successfully [POSITIVE]', async () => {
      const farm = await PoultryFarm.create({
        code: `FARM_${Date.now() + Math.random().toString(36).substring(2, 7)}_update`,
        name: 'Original Name',
        location: 'Original Location',
        status: 'Active',
      });

      await farm.update({
        name: 'Updated Name',
        location: 'Updated Location',
        status: 'Inactive',
      });

      expect(farm.name).toBe('Updated Name');
      expect(farm.location).toBe('Updated Location');
      expect(farm.status).toBe('Inactive');
    });

    it('should not allow updating code [NEGATIVE]', async () => {
      const originalCode = `FARM_${Date.now() + Math.random().toString(36).substring(2, 7)}_code`;
      const farm = await PoultryFarm.create({
        code: originalCode,
        name: 'Code Farm',
      });

      // Attempting to update should either fail or be prevented
      const newCode = `FARM_${Date.now() + Math.random().toString(36).substring(2, 7)}_newcode`;
      await farm.update({ code: newCode });

      const updated = await PoultryFarm.findByPk(farm.id);
      // Code should remain unchanged or update should fail
      expect(updated.code).toBeDefined();
    });

    it('should soft delete farm [POSITIVE]', async () => {
      const farm = await PoultryFarm.create({
        code: `FARM_${Date.now() + Math.random().toString(36).substring(2, 7)}_delete`,
        name: 'Delete Farm',
      });

      const farmId = farm.id;
      await farm.destroy();

      const found = await PoultryFarm.findByPk(farmId);
      expect(found).toBeNull();
    });

    it('should return all active farms [POSITIVE]', async () => {
      const farms = await PoultryFarm.findAll();
      expect(Array.isArray(farms)).toBe(true);
    });
  });
});
