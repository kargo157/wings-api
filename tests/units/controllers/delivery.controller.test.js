/**
 * Delivery Controller Unit Tests
 * Tests for delivery controller methods with comprehensive coverage
 */

const request = require('supertest');
const app = require('../../../app');
const { Delivery, Vehicle, User, Shop, ShopOrder } = require('../../../models');

describe('Delivery Controller - Unit Tests', () => {
  const apiPath = '/api/deliveries';
  let testVehicle;
  let testUser;
  let testShop;
  let testOrder;

  beforeEach(async () => {
    // Clear previous data if needed or just use unique registrations
    testVehicle = await Vehicle.create({
      registrationNumber: `VH_CONTROLLER_${Date.now()}`,
      vehicleType: 'truck',
      henCapacity: 1000,
      status: 'Active',
    });

    testUser = await User.create({
      username: `driver_ctrl_${Date.now()}`,
      firstName: 'Test',
      lastName: 'Driver',
      email: `test_ctrl_${Date.now()}@test.com`,
      phone: '9876543210',
      password: 'password123',
      role: 'driver',
    });

    testShop = await Shop.create({
      code: `S_CTRL_${Date.now()}`,
      name: 'Test Shop'
    });

    testOrder = await ShopOrder.create({
      orderCode: `O_CTRL_${Date.now()}`,
      shopCode: testShop.code,
      shopName: testShop.name,
      henQuantity: 50,
      plannedWeight: 75.0
    });
  });

  describe('Delivery CRUD Operations [POSITIVE Cases]', () => {
    it('should handle delivery creation successfully', async () => {
      const data = {
        vehicleId: testVehicle.id,
        driverId: testUser.id,
        shopOrderIds: [testOrder.orderId]
      };

      const response = await request(app).post(apiPath).send(data);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
    });

    it('should retrieve delivery successfully', async () => {
      const delivery = await Delivery.create({
        vehicleId: testVehicle.id,
        driverId: testUser.id,
        status: 'Planned'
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
        status: 'Planned'
      });

      const response = await request(app)
        .put(`${apiPath}/${delivery.id}`)
        .send({ status: 'Out For Delivery' });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.status).toBe('Out For Delivery');
    });

    it('should delete delivery successfully', async () => {
      const delivery = await Delivery.create({
        vehicleId: testVehicle.id,
        driverId: testUser.id,
        status: 'Planned'
      });

      const response = await request(app).delete(`${apiPath}/${delivery.id}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe('Delivery CRUD Operations [NEGATIVE Cases]', () => {
    it('should reject delivery creation with missing shopOrderIds', async () => {
      const response = await request(app).post(apiPath).send({
        vehicleId: testVehicle.id,
        driverId: testUser.id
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
        .send({ status: 'Completed' });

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
