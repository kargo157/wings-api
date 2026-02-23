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
      registrationNumber: `VH_${Date.now()}`,
      vehicleType: 'truck',
      henCapacity: 1000,
      status: 'Active',
    });

    testUser = await User.create({
      username: `driver_${Date.now()}`,
      firstName: 'Test',
      lastName: 'Driver',
      email: `test_${Date.now()}@test.com`,
      phone: '9876543210',
      password: 'password123',
      role: 'driver',
    });

    testOrder = await ShopOrder.create({
      orderCode: `ORDER_${Date.now()}`,
      shopName: 'Test Shop',
      shopCode: 'SHOP001',
    });
  });

  describe('Delivery CRUD Operations [POSITIVE Cases]', () => {
    it('should handle delivery creation successfully', async () => {
      const data = {
        vehicleId: testVehicle.id,
        driverId: testUser.id,
        orderId: testOrder.orderId,
        amountReceived: 5000.0,
        paymentMethod: 'cash',
      };

      const response = await request(app).post(apiPath).send(data);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
    });

    it('should retrieve delivery successfully', async () => {
      const delivery = await Delivery.create({
        vehicleId: testVehicle.id,
        driverId: testUser.id,
        orderId: testOrder.orderId,
        amountReceived: 3000,
      });

      const response = await request(app).get(`${apiPath}/${delivery.id}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(delivery.id);
    });

    it('should update delivery successfully', async () => {
      const delivery = await Delivery.create({
        vehicleId: testVehicle.id,
        driverId: testUser.id,
        orderId: testOrder.orderId,
        amountReceived: 2500,
      });

      const response = await request(app)
        .put(`${apiPath}/${delivery.id}`)
        .send({ amountReceived: 3500.0 });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });

    it('should delete delivery successfully', async () => {
      const delivery = await Delivery.create({
        vehicleId: testVehicle.id,
        driverId: testUser.id,
        orderId: testOrder.orderId,
        amountReceived: 1500,
      });

      const response = await request(app).delete(`${apiPath}/${delivery.id}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe('Delivery CRUD Operations [NEGATIVE Cases]', () => {
    it('should handle delivery creation with minimal data', async () => {
      const response = await request(app).post(apiPath).send({
        orderId: testOrder.orderId,
        amountReceived: 1000,
      });

      expect([201, 400]).toContain(response.status);
    });

    it('should handle delivery creation with paymentMethod', async () => {
      const response = await request(app).post(apiPath).send({
        orderId: testOrder.orderId,
        amountReceived: 1000,
        paymentMethod: 'cash',
      });

      expect([201, 400]).toContain(response.status);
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
        .send({ amountReceived: 5000 });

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
