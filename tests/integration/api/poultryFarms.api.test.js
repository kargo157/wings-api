/**
 * PoultryFarm API Integration Tests
 * End-to-end tests for all poultry farm endpoints
 */

const request = require('supertest');
const app = require('../../../app');
const { PoultryFarm } = require('../../../models');

describe('PoultryFarm API - Integration Tests', () => {
  const apiPath = '/api/poultry-farms';

  describe('POST /api/poultry-farms - Create PoultryFarm', () => {
    it('should create poultry farm with valid data [POSITIVE]', async () => {
      const data = {
        code: `FARM_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        name: 'Central Poultry Farm',
        location: 'Northern Region',
        owner: 'Farm Owner Name',
        pointOfContactName: 'Manager',
        pointOfContactPhone: '9876543210',
        phone: '9876543211',
        status: 'Active',
      };

      const response = await request(app).post(apiPath).send(data);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data.code).toBe(data.code);
      expect(response.body.data.name).toBe(data.name);
    });

    it('should reject farm without code [NEGATIVE]', async () => {
      const response = await request(app).post(apiPath).send({
        name: 'Farm Name',
      });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should reject farm without name [NEGATIVE]', async () => {
      const response = await request(app)
        .post(apiPath)
        .send({
          code: `FARM_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should reject duplicate code [NEGATIVE]', async () => {
      const code = `FARM_${Date.now() + Math.random().toString(36).substring(2, 7)}`;

      await request(app).post(apiPath).send({
        code,
        name: 'Farm 1',
      });

      const response = await request(app).post(apiPath).send({
        code,
        name: 'Farm 2',
      });

      expect(response.status).toBe(400);
    });

    it('should set status to Active by default [POSITIVE]', async () => {
      const data = {
        code: `FARM_${Date.now() + Math.random().toString(36).substring(2, 7)}_default`,
        name: 'Default Status Farm',
      };

      const response = await request(app).post(apiPath).send(data);

      expect(response.status).toBe(201);
      expect(response.body.data.status).toBe('Active');
    });
  });

  describe('GET /api/poultry-farms - Get All PoultryFarms', () => {
    it('should return all poultry farms [POSITIVE]', async () => {
      const response = await request(app).get(apiPath);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body).toHaveProperty('count');
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    it('should include farm data with all fields [POSITIVE]', async () => {
      const farm = await PoultryFarm.create({
        code: `FARM_${Date.now() + Math.random().toString(36).substring(2, 7)}_full`,
        name: 'Full Data Farm',
        location: 'Central Region',
        owner: 'Owner Name',
      });

      const response = await request(app).get(apiPath);

      const found = response.body.data.find((f) => f.id === farm.id);
      expect(found).toBeDefined();
      expect(found.code).toBe(farm.code);
      expect(found.name).toBe(farm.name);
    });
  });

  describe('GET /api/poultry-farms/:id - Get PoultryFarm by ID', () => {
    it('should return farm by valid ID [POSITIVE]', async () => {
      const farm = await PoultryFarm.create({
        code: `FARM_${Date.now() + Math.random().toString(36).substring(2, 7)}_get`,
        name: 'Get Farm',
        location: 'Test Location',
      });

      const response = await request(app).get(`${apiPath}/${farm.id}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(farm.id);
      expect(response.body.data.code).toBe(farm.code);
    });

    it('should return 404 for non-existent farm [NEGATIVE]', async () => {
      const response = await request(app).get(`${apiPath}/99999`);

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });

  describe('PUT /api/poultry-farms/:id - Update PoultryFarm', () => {
    it('should update farm with valid data [POSITIVE]', async () => {
      const farm = await PoultryFarm.create({
        code: `FARM_${Date.now() + Math.random().toString(36).substring(2, 7)}_upd`,
        name: 'Original Name',
        location: 'Original Location',
        status: 'Active',
      });

      const response = await request(app).put(`${apiPath}/${farm.id}`).send({
        name: 'Updated Name',
        location: 'Updated Location',
        status: 'Inactive',
      });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe('Updated Name');
      expect(response.body.data.location).toBe('Updated Location');
    });

    it('should return 404 for non-existent farm [NEGATIVE]', async () => {
      const response = await request(app)
        .put(`${apiPath}/99999`)
        .send({ name: 'Updated' });

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });

    it('should reject duplicate code on update [NEGATIVE]', async () => {
      const code1 = `FARM_${Date.now() + Math.random().toString(36).substring(2, 7)}`;
      const code2 = `FARM_${Date.now() + Math.random().toString(36).substring(2, 7) + 1}`;

      const farm1 = await PoultryFarm.create({
        code: code1,
        name: 'Farm 1',
      });

      await PoultryFarm.create({
        code: code2,
        name: 'Farm 2',
      });

      const response = await request(app)
        .put(`${apiPath}/${farm1.id}`)
        .send({ code: code2 });

      expect(response.status).toBe(400);
    });
  });

  describe('DELETE /api/poultry-farms/:id - Delete PoultryFarm', () => {
    it('should delete farm successfully [POSITIVE]', async () => {
      const farm = await PoultryFarm.create({
        code: `FARM_${Date.now() + Math.random().toString(36).substring(2, 7)}_del`,
        name: 'Delete Me Farm',
      });

      const response = await request(app).delete(`${apiPath}/${farm.id}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Poultry farm deleted successfully');

      // Verify it's deleted
      const getResponse = await request(app).get(`${apiPath}/${farm.id}`);
      expect(getResponse.status).toBe(404);
    });

    it('should return 404 for non-existent farm [NEGATIVE]', async () => {
      const response = await request(app).delete(`${apiPath}/99999`);

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });
});
