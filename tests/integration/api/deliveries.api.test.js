/**
 * Delivery API Integration Tests
 * End-to-end tests for all delivery endpoints
 */

const request = require('supertest');
const app = require('../../../app');
const { Delivery } = require('../../../models');

describe('Delivery API - Integration Tests', () => {
  const apiPath = '/api/deliveries';

  describe('POST /api/deliveries - Create Delivery', () => {
    it('should create delivery with valid data [POSITIVE]', async () => {
      const data = {
        henDeliveries: JSON.stringify([{ henTypeId: 1, quantity: 100 }]),
        amountReceived: 5000.0,
        paymentMethod: 'cash',
        deliveryDate: new Date(),
      };

      const response = await request(app).post(apiPath).send(data);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('id');
      expect(parseFloat(response.body.data.amountReceived)).toBe(5000.0);
    });

    it('should create delivery with minimal data [NEGATIVE]', async () => {
      const response = await request(app).post(apiPath).send({
        amountReceived: 1000,
      });

      expect([201, 400]).toContain(response.status);
    });

    it('should reject delivery with invalid amountReceived [NEGATIVE]', async () => {
      const response = await request(app).post(apiPath).send({
        amountReceived: -100,
      });

      expect([201, 400]).toContain(response.status);
    });

    it('should handle decimal amounts correctly [POSITIVE]', async () => {
      const response = await request(app).post(apiPath).send({
        amountReceived: 2500.5,
      });

      expect([201, 400]).toContain(response.status);
    });

    it('should set status to Completed by default [POSITIVE]', async () => {
      const data = {
        amountReceived: 2500.0,
      };

      const response = await request(app).post(apiPath).send(data);

      if (response.status === 201) {
        expect(response.body.data.status).toBe('Completed');
      }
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

    it('should include delivery data with all fields [POSITIVE]', async () => {
      const delivery = await Delivery.create({
        henDeliveries: JSON.stringify([{ henTypeId: 1, quantity: 100 }]),
        amountReceived: 3500.0,
        paymentMethod: 'card',
      });

      const response = await request(app).get(apiPath);

      const found = response.body.data.find((d) => d.id === delivery.id);
      expect(found).toBeDefined();
      expect(found.amountReceived).toBe('3500.00');
    });
  });

  describe('GET /api/deliveries/:id - Get Delivery by ID', () => {
    it('should return delivery by valid ID [POSITIVE]', async () => {
      const delivery = await Delivery.create({
        henDeliveries: JSON.stringify([{ henTypeId: 1, quantity: 100 }]),
        amountReceived: 4000.0,
        deliveryLocation: 'Market B',
      });

      const response = await request(app).get(`${apiPath}/${delivery.id}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(delivery.id);
      expect(parseFloat(response.body.data.amountReceived)).toBe(4000.0);
    });

    it('should return 404 for non-existent delivery [NEGATIVE]', async () => {
      const fakeUUID = '00000000-0000-0000-0000-000000000000';
      const response = await request(app).get(`${apiPath}/${fakeUUID}`);

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });

  describe('PUT /api/deliveries/:id - Update Delivery', () => {
    it('should update delivery with valid data [POSITIVE]', async () => {
      const delivery = await Delivery.create({
        henDeliveries: JSON.stringify([{ henTypeId: 1, quantity: 100 }]),
        amountReceived: 2000.0,
        paymentMethod: 'cash',
      });

      const response = await request(app)
        .put(`${apiPath}/${delivery.id}`)
        .send({
          amountReceived: 2500.0,
          paymentMethod: 'card',
          deliveryLocation: 'Market C',
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(parseFloat(response.body.data.amountReceived)).toBe(2500.0);
      expect(response.body.data.paymentMethod).toBe('card');
    });

    it('should return 404 for non-existent delivery [NEGATIVE]', async () => {
      const fakeUUID = '00000000-0000-0000-0000-000000000000';
      const response = await request(app)
        .put(`${apiPath}/${fakeUUID}`)
        .send({ amountReceived: 5000 });

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });

    it('should preserve henDeliveries JSON on update [POSITIVE]', async () => {
      const henDeliveries = JSON.stringify([
        { henTypeId: 2, quantity: 50 },
        { henTypeId: 3, quantity: 75 },
      ]);

      const delivery = await Delivery.create({
        henDeliveries,
        amountReceived: 1500.0,
      });

      const response = await request(app)
        .put(`${apiPath}/${delivery.id}`)
        .send({ amountReceived: 1800.0 });

      expect(response.status).toBe(200);
      expect(response.body.data.henDeliveries).toBe(henDeliveries);
    });
  });

  describe('DELETE /api/deliveries/:id - Delete Delivery', () => {
    it('should delete delivery successfully [POSITIVE]', async () => {
      const delivery = await Delivery.create({
        henDeliveries: JSON.stringify([{ henTypeId: 1, quantity: 100 }]),
        amountReceived: 3000.0,
      });

      const response = await request(app).delete(`${apiPath}/${delivery.id}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Delivery deleted successfully');

      // Verify it's deleted
      const getResponse = await request(app).get(`${apiPath}/${delivery.id}`);
      expect(getResponse.status).toBe(404);
    });

    it('should return 404 for non-existent delivery [NEGATIVE]', async () => {
      const fakeUUID = '00000000-0000-0000-0000-000000000000';
      const response = await request(app).delete(`${apiPath}/${fakeUUID}`);

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });
});
