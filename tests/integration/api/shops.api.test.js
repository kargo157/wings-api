/**
 * Shop API Integration Tests
 * End-to-end tests for all shop endpoints
 */

const request = require('supertest');
const app = require('../../../app');
const { Shop } = require('../../../models');

describe('Shop API - Integration Tests', () => {
  const apiPath = '/api/shops';

  describe('POST /api/shops - Create Shop', () => {
    it('should create shop with valid data [POSITIVE]', async () => {
      const data = {
        code: `SHOP_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        name: 'Main Market',
        owner: 'John Doe',
        phoneNumber: '9876543210',
        location: 'Downtown',
        status: 'Active',
        discountPrice: 10.5,
      };

      const response = await request(app).post(apiPath).send(data);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data.code).toBe(data.code);
      expect(response.body.data.name).toBe(data.name);
    });

    it('should reject shop without code [NEGATIVE]', async () => {
      const response = await request(app).post(apiPath).send({
        name: 'Shop Name',
      });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should reject shop without name [NEGATIVE]', async () => {
      const response = await request(app)
        .post(apiPath)
        .send({
          code: `SHOP_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should reject duplicate code [NEGATIVE]', async () => {
      const code = `SHOP_${Date.now() + Math.random().toString(36).substring(2, 7)}`;

      await request(app).post(apiPath).send({
        code,
        name: 'Shop 1',
      });

      const response = await request(app).post(apiPath).send({
        code,
        name: 'Shop 2',
      });

      expect(response.status).toBe(400);
    });
  });

  describe('GET /api/shops - Get All Shops', () => {
    it('should return all shops [POSITIVE]', async () => {
      await Shop.create({
        code: `SHOP_${Date.now() + Math.random().toString(36).substring(2, 7)}_1`,
        name: 'Shop One',
      });

      const response = await request(app).get(apiPath);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body).toHaveProperty('count');
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    it('should include default status Active [POSITIVE]', async () => {
      const created = await Shop.create({
        code: `SHOP_${Date.now() + Math.random().toString(36).substring(2, 7)}_full`,
        name: 'Retail Shop',
        location: 'City Center',
      });

      const response = await request(app).get(apiPath);

      const found = response.body.data.find((s) => s.id === created.id);
      expect(found).toBeDefined();
      expect(found.status).toBe('Active');
    });
  });

  describe('GET /api/shops/:id - Get Shop by ID', () => {
    it('should return shop by valid ID [POSITIVE]', async () => {
      const created = await Shop.create({
        code: `SHOP_${Date.now() + Math.random().toString(36).substring(2, 7)}_get`,
        name: 'Get Shop',
        location: 'Test Location',
      });

      const response = await request(app).get(`${apiPath}/${created.id}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(created.id);
      expect(response.body.data.code).toBe(created.code);
    });

    it('should return 404 for non-existent shop [NEGATIVE]', async () => {
      const response = await request(app).get(`${apiPath}/99999`);

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });

  describe('PUT /api/shops/:id - Update Shop', () => {
    it('should update shop with valid data [POSITIVE]', async () => {
      const shop = await Shop.create({
        code: `SHOP_${Date.now() + Math.random().toString(36).substring(2, 7)}_upd`,
        name: 'Original Name',
        status: 'Active',
        discountPrice: 5.0,
      });

      const response = await request(app).put(`${apiPath}/${shop.id}`).send({
        name: 'Updated Name',
        discountPrice: 15.75,
        status: 'Inactive',
      });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe('Updated Name');
      expect(response.body.data.discountPrice).toBe(15.75);
    });

    it('should return 404 for non-existent shop [NEGATIVE]', async () => {
      const response = await request(app)
        .put(`${apiPath}/99999`)
        .send({ name: 'Updated' });

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });

    it('should reject duplicate code on update [NEGATIVE]', async () => {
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

      const response = await request(app)
        .put(`${apiPath}/${shop1.id}`)
        .send({ code: code2 });

      expect(response.status).toBe(400);
    });
  });

  describe('DELETE /api/shops/:id - Delete Shop', () => {
    it('should delete shop successfully [POSITIVE]', async () => {
      const shop = await Shop.create({
        code: `SHOP_${Date.now() + Math.random().toString(36).substring(2, 7)}_del`,
        name: 'Delete Me Shop',
      });

      const response = await request(app).delete(`${apiPath}/${shop.id}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Shop deleted successfully');

      // Verify it's deleted
      const getResponse = await request(app).get(`${apiPath}/${shop.id}`);
      expect(getResponse.status).toBe(404);
    });

    it('should return 404 for non-existent shop [NEGATIVE]', async () => {
      const response = await request(app).delete(`${apiPath}/99999`);

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });
});
