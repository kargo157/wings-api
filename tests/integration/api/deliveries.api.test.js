/**
 * Delivery API Integration Tests
 * End-to-end tests for all delivery endpoints
 */

const request = require('supertest');
const app = require('../../../app');
const { Delivery, ShopOrder } = require('../../../models');

describe('Delivery API - Integration Tests', () => {
  const apiPath = '/api/deliveries';
  let testOrder;

  beforeEach(async () => {
    // Setup a test order to link deliveries to
    testOrder = await ShopOrder.create({
      orderCode: `DOC_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
      shopName: 'Delivery Test Shop',
      shopCode: `DTS_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
      status: 'Ordered'
    });
  });

  describe('POST /api/deliveries - Create Delivery', () => {
    it('should create delivery and update order status [POSITIVE]', async () => {
      const data = {
        orderId: testOrder.orderId,
        henDeliveries: JSON.stringify([{ henType: 'BROILER', quantity: 100 }]),
        amountReceived: 5000.0,
        paymentMethod: 'cash',
        deliveryDate: new Date(),
        status: 'Completed'
      };

      const response = await request(app).post(apiPath).send(data);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('id');

      // Verify ShopOrder status was updated
      const updatedOrder = await ShopOrder.findByPk(testOrder.orderId);
      expect(updatedOrder.status).toBe('Delivered');
      expect(updatedOrder.deliveredAt).toBeDefined();
    });

    it('should reject delivery without orderId [NEGATIVE]', async () => {
      const response = await request(app).post(apiPath).send({
        amountReceived: 1000,
      });

      expect(response.status).toBe(400);
      expect(response.body.message).toBe('Order ID is required');
    });

    it('should handle delivery creation correctly [POSITIVE]', async () => {
      const response = await request(app).post(apiPath).send({
        orderId: testOrder.orderId,
        status: 'Completed',
      });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
    });
  });

  describe('GET /api/deliveries - Get All Deliveries', () => {
    it('should return all deliveries [POSITIVE]', async () => {
      const response = await request(app).get(apiPath);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body).toHaveProperty('count');
      expect(Array.isArray(response.body.data)).toBe(true);
    });
  });

  describe('GET /api/deliveries/:id - Get Delivery by ID', () => {
    it('should return delivery by valid ID [POSITIVE]', async () => {
      const delivery = await Delivery.create({
        orderId: testOrder.orderId,
        amountReceived: 4000.0,
      });

      const response = await request(app).get(`${apiPath}/${delivery.id}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(delivery.id);
    });
  });

  describe('DELETE /api/deliveries/:id - Delete Delivery', () => {
    it('should delete delivery and revert order status [POSITIVE]', async () => {
      // Create a delivery
      const delivery = await Delivery.create({
        orderId: testOrder.orderId,
        amountReceived: 3000.0,
        status: 'Completed'
      });

      // Update order to Delivered manually or it would have been done by controller if created via API
      await testOrder.update({ status: 'Delivered' });

      const response = await request(app).delete(`${apiPath}/${delivery.id}`);

      expect(response.status).toBe(200);

      // Verify ShopOrder status was reverted
      const revertedOrder = await ShopOrder.findByPk(testOrder.orderId);
      expect(revertedOrder.status).toBe('Ordered');
      expect(revertedOrder.deliveredAt).toBeNull();
    });
  });
});
