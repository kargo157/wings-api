/**
 * HenType API Integration Tests
 * End-to-end tests for all hentype endpoints
 */

const request = require('supertest');
const app = require('../../../app');
const { HenType } = require('../../../models');

describe('HenType API - Integration Tests', () => {
  const apiPath = '/api/hen-types';

  describe('POST /api/hen-types - Create HenType', () => {
    it('should create hen type with valid data [POSITIVE]', async () => {
      const data = {
        code: `HT_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        name: 'Rhode Island Red',
        description: 'A high-quality dual-purpose breed',
      };

      const response = await request(app).post(apiPath).send(data);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data.code).toBe(data.code);
      expect(response.body.data.name).toBe(data.name);
    });

    it('should reject hen type without code [NEGATIVE]', async () => {
      const response = await request(app).post(apiPath).send({
        name: 'Leghorn',
      });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should reject hen type without name [NEGATIVE]', async () => {
      const response = await request(app)
        .post(apiPath)
        .send({
          code: `HT_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should reject duplicate code [NEGATIVE]', async () => {
      const code = `HT_${Date.now() + Math.random().toString(36).substring(2, 7)}`;

      await request(app).post(apiPath).send({
        code,
        name: 'Breed 1',
      });

      const response = await request(app).post(apiPath).send({
        code,
        name: 'Breed 2',
      });

      expect(response.status).toBe(400);
    });
  });

  describe('GET /api/hen-types - Get All HenTypes', () => {
    it('should return all hen types [POSITIVE]', async () => {
      await HenType.create({
        code: `HT_${Date.now() + Math.random().toString(36).substring(2, 7)}_1`,
        name: 'Sussex',
      });

      const response = await request(app).get(apiPath);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body).toHaveProperty('count');
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    it('should include all hen type properties [POSITIVE]', async () => {
      const created = await HenType.create({
        code: `HT_${Date.now() + Math.random().toString(36).substring(2, 7)}_full`,
        name: 'Wyandotte',
        description: 'Ornamental and productive',
      });

      const response = await request(app).get(apiPath);

      const found = response.body.data.find((h) => h.id === created.id);
      expect(found).toBeDefined();
      expect(found.code).toBe(created.code);
      expect(found.description).toBe('Ornamental and productive');
    });
  });

  describe('GET /api/hen-types/:id - Get HenType by ID', () => {
    it('should return hen type by valid ID [POSITIVE]', async () => {
      const created = await HenType.create({
        code: `HT_${Date.now() + Math.random().toString(36).substring(2, 7)}_get`,
        name: 'Brahma',
        description: 'Large breed',
      });

      const response = await request(app).get(`${apiPath}/${created.id}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(created.id);
      expect(response.body.data.code).toBe(created.code);
    });

    it('should return 404 for non-existent hen type [NEGATIVE]', async () => {
      const response = await request(app).get(`${apiPath}/99999`);

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });

  describe('PUT /api/hen-types/:id - Update HenType', () => {
    it('should update hen type with valid data [POSITIVE]', async () => {
      const henType = await HenType.create({
        code: `HT_${Date.now() + Math.random().toString(36).substring(2, 7)}_upd`,
        name: 'Original Name',
        description: 'Original description',
      });

      const response = await request(app).put(`${apiPath}/${henType.id}`).send({
        name: 'Updated Name',
        description: 'Updated description',
      });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe('Updated Name');
      expect(response.body.data.description).toBe('Updated description');
    });

    it('should return 404 for non-existent hen type [NEGATIVE]', async () => {
      const response = await request(app)
        .put(`${apiPath}/99999`)
        .send({ name: 'Updated' });

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });

    it('should reject duplicate code on update [NEGATIVE]', async () => {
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

      const response = await request(app)
        .put(`${apiPath}/${henType1.id}`)
        .send({ code: code2 });

      expect(response.status).toBe(400);
    });
  });

  describe('DELETE /api/hen-types/:id - Delete HenType', () => {
    it('should delete hen type successfully [POSITIVE]', async () => {
      const henType = await HenType.create({
        code: `HT_${Date.now() + Math.random().toString(36).substring(2, 7)}_del`,
        name: 'Australorp',
      });

      const response = await request(app).delete(`${apiPath}/${henType.id}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Hen type deleted successfully');

      // Verify it's deleted
      const getResponse = await request(app).get(`${apiPath}/${henType.id}`);
      expect(getResponse.status).toBe(404);
    });

    it('should return 404 for non-existent hen type [NEGATIVE]', async () => {
      const response = await request(app).delete(`${apiPath}/99999`);

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });
});
