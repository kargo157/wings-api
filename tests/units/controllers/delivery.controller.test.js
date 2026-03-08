/**
 * Delivery Controller Unit Tests
 * Tests for delivery controller methods with comprehensive coverage
 */

const request = require('supertest');
const app = require('../../../app');
const { Delivery, Vehicle, User, ShopOrder } = require('../../../models');

describe('Delivery Controller - Unit Tests', () => {
  const apiPath = '/api/deliveries';
  let testVehicle;
  let testUser;
  let testOrder;

  beforeEach(async () => {
    testVehicle = await Vehicle.create({
      registrationNumber: `VH_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
      vehicleType: 'truck',
      henCapacity: 1000,
      status: 'Active',
    });

    testUser = await User.create({
      username: `driver_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
      firstName: 'Test',
      lastName: 'Driver',
      email: `test_${Date.now() + Math.random().toString(36).substring(2, 7)}@test.com`,
      phone: '9876543210',
      password: 'password123',
      role: 'driver',
    });

    testOrder = await ShopOrder.create({
      orderCode: `ORDER_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
      shopName: 'Test Shop',
      shopCode: 'SHOP001',
    });
  });

  describe('Delivery CRUD Operations [POSITIVE Cases]', () => {
    it('should handle delivery creation successfully', async () => {
      const data = {
        orderId: testOrder.orderId,
        status: 'Completed',
      };

      const response = await request(app).post(apiPath).send(data);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
    });

    it('should retrieve delivery successfully', async () => {
      const delivery = await Delivery.create({
        orderId: testOrder.orderId,
      });

      const response = await request(app).get(`${apiPath}/${delivery.id}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(delivery.id);
    });

    it('should update delivery successfully', async () => {
      const delivery = await Delivery.create({
        orderId: testOrder.orderId,
        status: 'Pending',
      });

      const response = await request(app)
        .put(`${apiPath}/${delivery.id}`)
        .send({ status: 'Delivered' });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });

    it('should delete delivery successfully', async () => {
      const delivery = await Delivery.create({
        orderId: testOrder.orderId,
      });

      const response = await request(app).delete(`${apiPath}/${delivery.id}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe('Delivery CRUD Operations [NEGATIVE Cases]', () => {
    it('should reject delivery creation without orderId', async () => {
      const response = await request(app).post(apiPath).send({
        status: 'Completed',
      });

      expect(response.status).toBe(400);
    });

    it('should return 404 for non-existent delivery', async () => {
      const response = await request(app).get(
        `${apiPath}/00000000-0000-0000-0000-000000000000`
      );

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });

    it('should return 404 when updating non-existent delivery', async () => {
      const response = await request(app)
        .put(`${apiPath}/00000000-0000-0000-0000-000000000000`)
        .send({ status: 'Delivered' });

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });

    it('should return 404 when deleting non-existent delivery', async () => {
      const response = await request(app).delete(
        `${apiPath}/00000000-0000-0000-0000-000000000000`
      );

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });
});
