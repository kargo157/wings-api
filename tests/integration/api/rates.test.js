const request = require('supertest');
const app = require('../../../app');
const { sequelize, HenType } = require('../../../models');

describe('Rates API - Integration Tests', () => {
    beforeAll(async () => {
        await sequelize.sync({ alter: true });
    });

    beforeEach(async () => {
        // Clear all tables before each test
        await sequelize.truncate({ cascade: true });
    });

    afterAll(async () => {
        await sequelize.close();
    });

    const createBroiler = () => HenType.create({
        code: 'BROILER',
        name: 'Broiler',
        rates: ['vencob', 'CTBTA', 'CPWA', 'Tentative Price', 'Billing Price'],
    });

    const createLayer = () => HenType.create({
        code: 'LAYER',
        name: 'Layer',
        rates: ['Tentative Price', 'Billing Price'],
    });

    describe('POST /api/rates - Create Rate', () => {
        it('should create a rate with per-hen-type rate values', async () => {
            const broiler = await createBroiler();
            const layer = await createLayer();

            const response = await request(app)
                .post('/api/rates')
                .send({
                    date: '2026-03-14',
                    rateDetails: [
                        {
                            henTypeId: broiler.id,
                            values: { 'CTBTA': 95.25, 'CPWA': 110.75, 'vencob': 120.5 },
                        },
                        {
                            henTypeId: layer.id,
                            values: { 'Tentative Price': 100.75, 'Billing Price': 98.5 },
                        },
                    ],
                });

            expect(response.status).toBe(201);
            expect(response.body.success).toBe(true);
            expect(response.body.data.rateDetails.length).toBe(2);

            const broilerDetail = response.body.data.rateDetails.find(
                (d) => d.henTypeId === broiler.id
            );
            expect(broilerDetail.values['CTBTA']).toBe(95.25);
            expect(broilerDetail.values['CPWA']).toBe(110.75);

            const layerDetail = response.body.data.rateDetails.find(
                (d) => d.henTypeId === layer.id
            );
            expect(layerDetail.values['Tentative Price']).toBe(100.75);
            expect(layerDetail.values['Billing Price']).toBe(98.5);
        });

        it('should canonicalize value keys case-insensitively to the hen type rate names', async () => {
            const broiler = await createBroiler();

            const response = await request(app)
                .post('/api/rates')
                .send({
                    date: '2026-03-14',
                    rateDetails: [
                        { henTypeId: broiler.id, values: { 'ctbta': 95.25, 'cpwa': 110.75 } },
                    ],
                });

            expect(response.status).toBe(201);
            // Stored under the hen type's canonical names, not the lowercase input keys
            expect(response.body.data.rateDetails[0].values['CTBTA']).toBe(95.25);
            expect(response.body.data.rateDetails[0].values['CPWA']).toBe(110.75);
        });

        it('should reject value keys not configured on the hen type', async () => {
            const layer = await createLayer();

            const response = await request(app)
                .post('/api/rates')
                .send({
                    date: '2026-03-14',
                    rateDetails: [
                        { henTypeId: layer.id, values: { 'CTBTA': 95.25 } },
                    ],
                });

            expect(response.status).toBe(400);
            expect(response.body.success).toBe(false);
        });

        it('should reject rate creation without date', async () => {
            const response = await request(app)
                .post('/api/rates')
                .send({ rateDetails: [] });

            expect(response.status).toBe(400);
            expect(response.body.success).toBe(false);
        });

        it('should reject rate creation without rateDetails', async () => {
            const response = await request(app)
                .post('/api/rates')
                .send({ date: '2026-03-14' });

            expect(response.status).toBe(400);
            expect(response.body.success).toBe(false);
        });

        it('should reject rate creation with invalid henTypeId', async () => {
            const response = await request(app)
                .post('/api/rates')
                .send({
                    date: '2026-03-14',
                    rateDetails: [
                        { henTypeId: 9999, values: { 'Tentative Price': 120.0 } },
                    ],
                });

            expect(response.status).toBe(404);
            expect(response.body.success).toBe(false);
        });

        it('should reject a duplicate rate for the same date', async () => {
            const layer = await createLayer();

            await request(app)
                .post('/api/rates')
                .send({
                    date: '2026-03-14',
                    rateDetails: [{ henTypeId: layer.id, values: { 'Tentative Price': 100 } }],
                });

            const response = await request(app)
                .post('/api/rates')
                .send({
                    date: '2026-03-14',
                    rateDetails: [{ henTypeId: layer.id, values: { 'Tentative Price': 105 } }],
                });

            expect(response.status).toBe(400);
            expect(response.body.success).toBe(false);
        });
    });

    describe('GET /api/rates - List Rates', () => {
        it('should return empty list when no rates exist', async () => {
            const response = await request(app).get('/api/rates');

            expect(response.status).toBe(200);
            expect(response.body.success).toBe(true);
            expect(response.body.data).toEqual([]);
            expect(response.body.count).toBe(0);
        });

        it('should return all rates with details and hen types', async () => {
            const layer = await createLayer();

            await request(app)
                .post('/api/rates')
                .send({
                    date: '2026-03-14',
                    rateDetails: [{ henTypeId: layer.id, values: { 'Tentative Price': 100 } }],
                });

            await request(app)
                .post('/api/rates')
                .send({
                    date: '2026-03-15',
                    rateDetails: [{ henTypeId: layer.id, values: { 'Tentative Price': 105 } }],
                });

            const response = await request(app).get('/api/rates');

            expect(response.status).toBe(200);
            expect(response.body.count).toBe(2);
            expect(response.body.data[0].rateDetails).toBeDefined();
            expect(response.body.data[0].rateDetails[0].henType).toBeDefined();
            expect(response.body.data[0].rateDetails[0].henType.rates).toBeDefined();
        });
    });

    describe('GET /api/rates/:id - Get Rate by ID', () => {
        it('should return rate by ID with details', async () => {
            const layer = await createLayer();

            const createResponse = await request(app)
                .post('/api/rates')
                .send({
                    date: '2026-03-14',
                    rateDetails: [{ henTypeId: layer.id, values: { 'Tentative Price': 100 } }],
                });

            const rateId = createResponse.body.data.id;

            const response = await request(app).get(`/api/rates/${rateId}`);

            expect(response.status).toBe(200);
            expect(response.body.data.id).toBe(rateId);
            expect(response.body.data.rateDetails.length).toBe(1);
        });

        it('should return 404 for non-existent rate', async () => {
            const response = await request(app).get('/api/rates/9999');

            expect(response.status).toBe(404);
            expect(response.body.success).toBe(false);
        });
    });

    describe('PUT /api/rates/:id - Update Rate', () => {
        it('should replace rate details with new values', async () => {
            const broiler = await createBroiler();
            const layer = await createLayer();

            const createResponse = await request(app)
                .post('/api/rates')
                .send({
                    date: '2026-03-14',
                    rateDetails: [{ henTypeId: broiler.id, values: { 'CTBTA': 95.25 } }],
                });

            const rateId = createResponse.body.data.id;

            const response = await request(app)
                .put(`/api/rates/${rateId}`)
                .send({
                    rateDetails: [
                        { henTypeId: broiler.id, values: { 'CTBTA': 99.0, 'CPWA': 112.0 } },
                        { henTypeId: layer.id, values: { 'Tentative Price': 101.5 } },
                    ],
                });

            expect(response.status).toBe(200);
            expect(response.body.data.rateDetails.length).toBe(2);

            const broilerDetail = response.body.data.rateDetails.find(
                (d) => d.henTypeId === broiler.id
            );
            expect(broilerDetail.values['CTBTA']).toBe(99.0);
            expect(broilerDetail.values['CPWA']).toBe(112.0);
        });

        it('should return 404 for non-existent rate', async () => {
            const response = await request(app)
                .put('/api/rates/9999')
                .send({ date: '2026-03-20' });

            expect(response.status).toBe(404);
            expect(response.body.success).toBe(false);
        });
    });

    describe('DELETE /api/rates/:id - Delete Rate', () => {
        it('should soft delete a rate', async () => {
            const layer = await createLayer();

            const createResponse = await request(app)
                .post('/api/rates')
                .send({
                    date: '2026-03-14',
                    rateDetails: [{ henTypeId: layer.id, values: { 'Tentative Price': 100 } }],
                });

            const rateId = createResponse.body.data.id;

            const deleteResponse = await request(app).delete(`/api/rates/${rateId}`);

            expect(deleteResponse.status).toBe(200);
            expect(deleteResponse.body.success).toBe(true);

            // Verify rate is soft deleted
            const getResponse = await request(app).get(`/api/rates/${rateId}`);
            expect(getResponse.status).toBe(404);

            // Verify list is empty
            const listResponse = await request(app).get('/api/rates');
            expect(listResponse.body.count).toBe(0);
        });

        it('should return 404 for non-existent rate', async () => {
            const response = await request(app).delete('/api/rates/9999');

            expect(response.status).toBe(404);
            expect(response.body.success).toBe(false);
        });
    });
});
