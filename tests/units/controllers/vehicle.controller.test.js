/**
 * Vehicle Controller Unit Tests
 * Tests for vehicle controller methods with comprehensive coverage
 */

const request = require('supertest');
const app = require('../../../app');
const { Vehicle } = require('../../../models');

describe('Vehicle Controller - Unit Tests', () => {
  const apiPath = '/api/vehicles';

  describe('Vehicle CRUD Operations [POSITIVE Cases]', () => {
    it('should handle vehicle creation successfully', async () => {
      const data = {
        registrationNumber: `VH_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        vehicleType: 'truck',
        henCapacity: 1000,
        status: 'Active',
      };

      const response = await request(app).post(apiPath).send(data);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
    });

    it('should retrieve vehicle successfully', async () => {
      const vehicle = await Vehicle.create({
        registrationNumber: `VH_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        vehicleType: 'van',
        henCapacity: 500,
      });

      const response = await request(app).get(`${apiPath}/${vehicle.id}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(vehicle.id);
    });

    it('should update vehicle successfully', async () => {
      const vehicle = await Vehicle.create({
        registrationNumber: `VH_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        vehicleType: 'truck',
        henCapacity: 800,
        status: 'Active',
      });

      const response = await request(app)
        .put(`${apiPath}/${vehicle.id}`)
        .send({ status: 'Inactive' });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });

    it('should delete vehicle successfully', async () => {
      const vehicle = await Vehicle.create({
        registrationNumber: `VH_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        vehicleType: 'truck',
        henCapacity: 600,
      });

      const response = await request(app).delete(`${apiPath}/${vehicle.id}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe('Vehicle CRUD Operations [NEGATIVE Cases]', () => {
    it('should reject vehicle with missing registrationNumber', async () => {
      const response = await request(app)
        .post(apiPath)
        .send({ vehicleType: 'truck', henCapacity: 1000 });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should return 404 for non-existent vehicle', async () => {
      const response = await request(app).get(`${apiPath}/99999`);

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });

    it('should return 404 when updating non-existent vehicle', async () => {
      const response = await request(app)
        .put(`${apiPath}/99999`)
        .send({ status: 'Inactive' });

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });

    it('should return 404 when deleting non-existent vehicle', async () => {
      const response = await request(app).delete(`${apiPath}/99999`);

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });
});
