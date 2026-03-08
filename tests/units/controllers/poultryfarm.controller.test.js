/**
 * PoultryFarm Controller Unit Tests
 * Tests for poultry farm controller methods with comprehensive coverage
 */

const request = require('supertest');
const app = require('../../../app');
const { PoultryFarm } = require('../../../models');

describe('PoultryFarm Controller - Unit Tests', () => {
  const apiPath = '/api/poultry-farms';

  describe('PoultryFarm CRUD Operations [POSITIVE Cases]', () => {
    it('should handle poultry farm creation successfully', async () => {
      const data = {
        code: `FARM_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        name: 'Central Farm',
        location: 'North Region',
        owner: 'Owner Name',
      };

      const response = await request(app).post(apiPath).send(data);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
    });

    it('should retrieve poultry farm successfully', async () => {
      const farm = await PoultryFarm.create({
        code: `FARM_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        name: 'Test Farm',
      });

      const response = await request(app).get(`${apiPath}/${farm.id}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(farm.id);
    });

    it('should update poultry farm successfully', async () => {
      const farm = await PoultryFarm.create({
        code: `FARM_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        name: 'Original',
      });

      const response = await request(app)
        .put(`${apiPath}/${farm.id}`)
        .send({ name: 'Updated', location: 'New Location' });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });

    it('should delete poultry farm successfully', async () => {
      const farm = await PoultryFarm.create({
        code: `FARM_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        name: 'Delete Me',
      });

      const response = await request(app).delete(`${apiPath}/${farm.id}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe('PoultryFarm CRUD Operations [NEGATIVE Cases]', () => {
    it('should reject poultry farm with missing code', async () => {
      const response = await request(app).post(apiPath).send({ name: 'Farm' });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should reject poultry farm with missing name', async () => {
      const response = await request(app)
        .post(apiPath)
        .send({ code: `FARM_${Date.now() + Math.random().toString(36).substring(2, 7)}` });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should return 404 for non-existent poultry farm', async () => {
      const response = await request(app).get(`${apiPath}/99999`);

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });

    it('should return 404 when updating non-existent poultry farm', async () => {
      const response = await request(app)
        .put(`${apiPath}/99999`)
        .send({ name: 'Updated' });

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });

    it('should return 404 when deleting non-existent poultry farm', async () => {
      const response = await request(app).delete(`${apiPath}/99999`);

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });
});
