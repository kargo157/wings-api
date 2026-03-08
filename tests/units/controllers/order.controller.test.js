/**
 * ShopOrder Controller Unit Tests
 * Tests for shop order controller methods with comprehensive coverage
 */

const request = require('supertest');
const app = require('../../../app');
const { ShopOrder } = require('../../../models');

describe('ShopOrder Controller - Unit Tests', () => {
  const apiPath = '/api/orders';

  describe('ShopOrder CRUD Operations [POSITIVE Cases]', () => {
    it('should handle order creation successfully', async () => {
      const data = {
        orderCode: `ORDER_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        shopName: 'Main Market',
        shopCode: 'SHOP_MAIN',
        status: 'Ordered',
      };

      const response = await request(app).post(apiPath).send(data);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
    });

    it('should retrieve order with API response format [POSITIVE]', async () => {
      // Create via API to get proper response format
      const createResponse = await request(app)
        .post(apiPath)
        .send({
          orderCode: `ORD_GET_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
          shopName: 'Get Shop',
          shopCode: `SHOP_GET_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        });

      const orderId = createResponse.body.data.orderID;
      const response = await request(app).get(`${apiPath}/${orderId}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.orderID).toBeDefined();
    });

    it('should update order status [POSITIVE]', async () => {
      // Create via API
      const createResponse = await request(app)
        .post(apiPath)
        .send({
          orderCode: `ORD_UPD_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
          shopName: 'Update Shop',
          shopCode: `SHOP_UPD_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        });

      const orderId = createResponse.body.data.orderID;
      const response = await request(app)
        .put(`${apiPath}/${orderId}`)
        .send({ status: 'Out For Delivery' });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.status).toBe('Out For Delivery');
    });

    it('should delete order successfully', async () => {
      const order = await ShopOrder.create({
        orderCode: `ORDER_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        shopName: 'Delete Shop',
        shopCode: 'SHOP_DEL',
      });

      const response = await request(app).delete(`${apiPath}/${order.orderId}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe('ShopOrder CRUD Operations [NEGATIVE Cases]', () => {
    it('should reject order with missing required fields [NEGATIVE]', async () => {
      const response = await request(app).post(apiPath).send({
        shopName: 'Shop',
      });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should reject order with missing shopName [NEGATIVE]', async () => {
      const response = await request(app)
        .post(apiPath)
        .send({
          orderCode: `ORDER_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
          shopCode: `SHOP_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should reject order with missing shopCode [NEGATIVE]', async () => {
      const response = await request(app)
        .post(apiPath)
        .send({
          orderCode: `ORDER_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
          shopName: 'Shop',
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should return 404 for non-existent order', async () => {
      const response = await request(app).get(
        `${apiPath}/00000000-0000-0000-0000-000000000000`
      );

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });

    it('should return 404 when updating non-existent order', async () => {
      const response = await request(app)
        .put(`${apiPath}/00000000-0000-0000-0000-000000000000`)
        .send({ status: 'Delivered' });

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });

    it('should return 404 when deleting non-existent order', async () => {
      const response = await request(app).delete(
        `${apiPath}/00000000-0000-0000-0000-000000000000`
      );

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });
});
