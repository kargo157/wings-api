/**
 * Vehicle API Integration Tests
 * End-to-end tests for all vehicle endpoints
 */

const request = require('supertest');
const app = require('../../../app');
const { Vehicle } = require('../../../models');

describe('Vehicle API - Integration Tests', () => {
  const apiPath = '/api/vehicles';

  describe('POST /api/vehicles - Create Vehicle', () => {
    it('should create vehicle with valid data [POSITIVE]', async () => {
      const vehicleData = {
        registrationNumber: `REG_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        vehicleType: 'truck',
        make: 'Mahindra',
        model: 'Bolero',
        year: 2023,
        henCapacity: 500,
        status: 'Active',
      };

      const response = await request(app).post(apiPath).send(vehicleData);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data.registrationNumber).toBe(
        vehicleData.registrationNumber
      );
      expect(response.body.data.vehicleType).toBe(vehicleData.vehicleType);
    });

    it('should reject vehicle without registrationNumber [NEGATIVE]', async () => {
      const response = await request(app).post(apiPath).send({
        vehicleType: 'van',
        henCapacity: 300,
        status: 'Active',
      });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should reject duplicate registrationNumber [NEGATIVE]', async () => {
      const regNumber = `REG_${Date.now() + Math.random().toString(36).substring(2, 7)}`;

      await request(app).post(apiPath).send({
        registrationNumber: regNumber,
        vehicleType: 'pickup',
        henCapacity: 200,
        status: 'Active',
      });

      const response = await request(app).post(apiPath).send({
        registrationNumber: regNumber,
        vehicleType: 'truck',
        henCapacity: 500,
        status: 'Active',
      });

      expect(response.status).toBe(400);
    });

    it('should reject invalid vehicleType [NEGATIVE]', async () => {
      const response = await request(app)
        .post(apiPath)
        .send({
          registrationNumber: `REG_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
          vehicleType: 'helicopter',
          henCapacity: 500,
          status: 'Active',
        });

      expect(response.status).toBe(400);
    });
  });

  describe('GET /api/vehicles - Get All Vehicles', () => {
    it('should return all vehicles [POSITIVE]', async () => {
      // Create test vehicles
      await Vehicle.create({
        registrationNumber: `REG_${Date.now() + Math.random().toString(36).substring(2, 7)}_1`,
        vehicleType: 'pickup',
        henCapacity: 200,
      });

      const response = await request(app).get(apiPath);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body).toHaveProperty('count');
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    it('should include all vehicle properties [NEGATIVE - edge case]', async () => {
      const created = await Vehicle.create({
        registrationNumber: `REG_${Date.now() + Math.random().toString(36).substring(2, 7)}_full`,
        vehicleType: 'van',
        make: 'Toyota',
        model: 'Hiace',
        year: 2022,
        henCapacity: 350,
        status: 'Active',
      });

      const response = await request(app).get(apiPath);

      const found = response.body.data.find((v) => v.id === created.id);
      expect(found).toBeDefined();
      expect(found.registrationNumber).toBe(created.registrationNumber);
      expect(found.make).toBe('Toyota');
    });
  });

  describe('GET /api/vehicles/:id - Get Vehicle by ID', () => {
    it('should return vehicle by valid ID [POSITIVE]', async () => {
      const created = await Vehicle.create({
        registrationNumber: `REG_${Date.now() + Math.random().toString(36).substring(2, 7)}_get`,
        vehicleType: 'truck',
        henCapacity: 500,
        status: 'Active',
      });

      const response = await request(app).get(`${apiPath}/${created.id}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(created.id);
      expect(response.body.data.registrationNumber).toBe(
        created.registrationNumber
      );
    });

    it('should return 404 for non-existent vehicle [NEGATIVE]', async () => {
      const response = await request(app).get(`${apiPath}/99999`);

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });

  describe('PUT /api/vehicles/:id - Update Vehicle', () => {
    it('should update vehicle with valid data [POSITIVE]', async () => {
      const vehicle = await Vehicle.create({
        registrationNumber: `REG_${Date.now() + Math.random().toString(36).substring(2, 7)}_upd`,
        vehicleType: 'pickup',
        henCapacity: 200,
        status: 'Active',
      });

      const response = await request(app).put(`${apiPath}/${vehicle.id}`).send({
        henCapacity: 300,
        status: 'Maintenance',
      });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.henCapacity).toBe(300);
      expect(response.body.data.status).toBe('Maintenance');
    });

    it('should return 404 for non-existent vehicle [NEGATIVE]', async () => {
      const response = await request(app)
        .put(`${apiPath}/99999`)
        .send({ henCapacity: 300 });

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });

    it('should reject invalid vehicleType on update [NEGATIVE]', async () => {
      const vehicle = await Vehicle.create({
        registrationNumber: `REG_${Date.now() + Math.random().toString(36).substring(2, 7)}_inv`,
        vehicleType: 'pickup',
        henCapacity: 200,
        status: 'Active',
      });

      const response = await request(app)
        .put(`${apiPath}/${vehicle.id}`)
        .send({ vehicleType: 'boat' });

      expect(response.status).toBe(400);
    });
  });

  describe('DELETE /api/vehicles/:id - Delete Vehicle', () => {
    it('should delete vehicle successfully [POSITIVE]', async () => {
      const vehicle = await Vehicle.create({
        registrationNumber: `REG_${Date.now() + Math.random().toString(36).substring(2, 7)}_del`,
        vehicleType: 'pickup',
        henCapacity: 200,
        status: 'Active',
      });

      const response = await request(app).delete(`${apiPath}/${vehicle.id}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Vehicle deleted successfully');

      // Verify it's deleted
      const getResponse = await request(app).get(`${apiPath}/${vehicle.id}`);
      expect(getResponse.status).toBe(404);
    });

    it('should return 404 for non-existent vehicle [NEGATIVE]', async () => {
      const response = await request(app).delete(`${apiPath}/99999`);

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });
});
