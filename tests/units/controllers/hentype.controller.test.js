/**
 * HenType Controller Unit Tests
 * Tests for hentype controller methods with comprehensive coverage
 */

const request = require('supertest');
const app = require('../../../app');
const { HenType } = require('../../../models');

describe('HenType Controller - Unit Tests', () => {
  const apiPath = '/api/hen-types';

  describe('HenType CRUD Operations [POSITIVE Cases]', () => {
    it('should handle hen type creation successfully', async () => {
      const data = {
        code: `HT_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        name: 'Broiler',
        description: 'Broiler chicken for meat',
      };

      const response = await request(app).post(apiPath).send(data);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
    });

    it('should retrieve hen type successfully', async () => {
      const henType = await HenType.create({
        code: `HT_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        name: 'Layer',
      });

      const response = await request(app).get(`${apiPath}/${henType.id}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(henType.id);
    });

    it('should update hen type successfully', async () => {
      const henType = await HenType.create({
        code: `HT_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        name: 'Original',
      });

      const response = await request(app)
        .put(`${apiPath}/${henType.id}`)
        .send({ name: 'Updated' });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });

    it('should delete hen type successfully', async () => {
      const henType = await HenType.create({
        code: `HT_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        name: 'Delete Me',
      });

      const response = await request(app).delete(`${apiPath}/${henType.id}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe('HenType CRUD Operations [NEGATIVE Cases]', () => {
    it('should reject hen type with missing code', async () => {
      const response = await request(app).post(apiPath).send({ name: 'Test' });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should reject hen type with missing name', async () => {
      const response = await request(app)
        .post(apiPath)
        .send({ code: `HT_${Date.now() + Math.random().toString(36).substring(2, 7)}` });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should return 404 for non-existent hen type', async () => {
      const response = await request(app).get(`${apiPath}/99999`);

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });

    it('should return 404 when updating non-existent hen type', async () => {
      const response = await request(app)
        .put(`${apiPath}/99999`)
        .send({ name: 'Updated' });

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });

    it('should return 404 when deleting non-existent hen type', async () => {
      const response = await request(app).delete(`${apiPath}/99999`);

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });
});
