/**
 * Shop Controller Unit Tests
 * Tests for shop controller methods with comprehensive coverage
 */

const request = require('supertest');
const app = require('../../../app');
const { Shop } = require('../../../models');

describe('Shop Controller - Unit Tests', () => {
  const apiPath = '/api/shops';

  describe('Shop CRUD Operations [POSITIVE Cases]', () => {
    it('should handle shop creation successfully', async () => {
      const data = {
        code: `SHOP_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        name: 'Main Market',
        owner: 'John Doe',
        phoneNumber: '9876543210',
        location: 'Downtown',
      };

      const response = await request(app).post(apiPath).send(data);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
    });

    it('should retrieve shop successfully', async () => {
      const shop = await Shop.create({
        code: `SHOP_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        name: 'Market',
      });

      const response = await request(app).get(`${apiPath}/${shop.id}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(shop.id);
    });

    it('should update shop successfully', async () => {
      const shop = await Shop.create({
        code: `SHOP_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        name: 'Original',
      });

      const response = await request(app)
        .put(`${apiPath}/${shop.id}`)
        .send({ name: 'Updated', status: 'Inactive' });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });

    it('should delete shop successfully', async () => {
      const shop = await Shop.create({
        code: `SHOP_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        name: 'Delete Me',
      });

      const response = await request(app).delete(`${apiPath}/${shop.id}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe('Shop CRUD Operations [NEGATIVE Cases]', () => {
    it('should reject shop with missing code', async () => {
      const response = await request(app).post(apiPath).send({ name: 'Shop' });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should reject shop with missing name', async () => {
      const response = await request(app)
        .post(apiPath)
        .send({ code: `SHOP_${Date.now() + Math.random().toString(36).substring(2, 7)}` });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should return 404 for non-existent shop', async () => {
      const response = await request(app).get(`${apiPath}/99999`);

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });

    it('should return 404 when updating non-existent shop', async () => {
      const response = await request(app)
        .put(`${apiPath}/99999`)
        .send({ name: 'Updated' });

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });

    it('should return 404 when deleting non-existent shop', async () => {
      const response = await request(app).delete(`${apiPath}/99999`);

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });
});
