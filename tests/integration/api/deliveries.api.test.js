/**
 * Delivery API Integration Tests
 * End-to-end tests for all delivery endpoints
 */

const request = require('supertest');
const app = require('../../../app');
const { Delivery, Vehicle, User, Shop, ShopOrder, DeliveryLineItem } = require('../../../models');

describe('Delivery API - Integration Tests', () => {
  const apiPath = '/api/deliveries';
  let testVehicle;
  let testDriver;
  let testShop;
  let testOrder;

  beforeEach(async () => {
    testVehicle = await Vehicle.create({
      registrationNumber: `REG_${Date.now()}`,
      vehicleType: 'van',
      henCapacity: 1000,
      status: 'Active'
    });

    testDriver = await User.create({
      username: `driver_${Date.now()}`,
      firstName: 'Test',
      lastName: 'Driver',
      email: `driver_${Date.now()}@example.com`,
      phone: '1234567890',
      password: 'password123',
      role: 'driver'
    });

    testShop = await Shop.create({
      code: `S_${Date.now()}`,
      name: 'Test Shop',
      location: 'Test Location'
    });

    testOrder = await ShopOrder.create({
      orderCode: `O_${Date.now()}`,
      shopCode: testShop.code,
      shopName: testShop.name,
      henQuantity: 100,
      plannedWeight: 150.0
    });
  });

  describe('POST /api/deliveries - Create Delivery', () => {
    it('should create delivery with valid data [POSITIVE]', async () => {
      const data = {
        vehicleId: testVehicle.id,
        driverId: testDriver.id,
        shopOrderIds: [testOrder.orderId]
      };

      const response = await request(app).post(apiPath).send(data);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data.vehicleId).toBe(testVehicle.id);
      expect(response.body.data.driverId).toBe(testDriver.id);
    });

    it('should reject delivery with missing required fields [NEGATIVE]', async () => {
      const response = await request(app).post(apiPath).send({
        vehicleId: testVehicle.id
      });

      expect(response.status).toBe(400);
    });

    it('should reject delivery with non-existent vehicle [NEGATIVE]', async () => {
      const response = await request(app).post(apiPath).send({
        vehicleId: 99999,
        driverId: testDriver.id,
        shopOrderIds: [testOrder.orderId]
      });

      expect(response.status).toBe(404);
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
      // Create a delivery first
      const delivery = await Delivery.create({
        vehicleId: testVehicle.id,
        driverId: testDriver.id,
        status: 'Planned'
      });

      const response = await request(app).get(`${apiPath}/${delivery.id}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(delivery.id);
    });

    it('should return 404 for non-existent delivery [NEGATIVE]', async () => {
      const fakeUUID = '00000000-0000-0000-0000-000000000000';
      const response = await request(app).get(`${apiPath}/${fakeUUID}`);

      expect(response.status).toBe(404);
    });
  });

  describe('PUT /api/deliveries/:id - Update Delivery', () => {
    it('should update delivery status [POSITIVE]', async () => {
      const delivery = await Delivery.create({
        vehicleId: testVehicle.id,
        driverId: testDriver.id,
        status: 'Planned'
      });

      const response = await request(app)
        .put(`${apiPath}/${delivery.id}`)
        .send({
          status: 'Out For Delivery'
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.status).toBe('Out For Delivery');
    });

    it('should return 404 for non-existent delivery [NEGATIVE]', async () => {
      const fakeUUID = '00000000-0000-0000-0000-000000000000';
      const response = await request(app)
        .put(`${apiPath}/${fakeUUID}`)
        .send({ status: 'Completed' });

      expect(response.status).toBe(404);
    });
  });

  describe('DELETE /api/deliveries/:id - Delete Delivery', () => {
    it('should delete delivery successfully [POSITIVE]', async () => {
      const delivery = await Delivery.create({
        vehicleId: testVehicle.id,
        driverId: testDriver.id,
        status: 'Planned'
      });

      const response = await request(app).delete(`${apiPath}/${delivery.id}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);

      // Verify it's deleted
      const getResponse = await request(app).get(`${apiPath}/${delivery.id}`);
      expect(getResponse.status).toBe(404);
    });
  });
});
