const request = require('supertest');
const app = require('../../../app');
const { sequelize, Rate, RateDetail, HenType } = require('../../../models');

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

    describe('POST /api/rates - Create Rate', () => {
        it('should create a rate with rate details', async () => {
            // Create hen types first
            const broiler = await HenType.create({
                code: 'broiler',
                name: 'Broiler',
            });

            const layer = await HenType.create({
                code: 'layer',
                name: 'Layer',
            });

            const response = await request(app)
                .post('/api/rates')
                .send({
                    date: '2026-03-14',
                    vencob: 45.50,
                    ctbta: 12.75,
                    cpwa: 8.25,
                    rateDetails: [
                        {
                            henTypeId: broiler.id,
                            tentativeRate: 120.00,
                            avgWeightPerHen: 2.50,
                        },
                        {
                            henTypeId: layer.id,
                            tentativeRate: 95.00,
                            avgWeightPerHen: 1.80,
                        },
                    ],
                });

            expect(response.status).toBe(201);
            expect(response.body.success).toBe(true);
            expect(response.body.data).toBeDefined();
            expect(response.body.data.date).toBeDefined();
            expect(Number(response.body.data.vencob)).toBe(45.50);
            expect(response.body.data.rateDetails).toBeDefined();
            expect(response.body.data.rateDetails.length).toBe(2);
        });

        it('should reject rate creation without date', async () => {
            const response = await request(app)
                .post('/api/rates')
                .send({
                    vencob: 45.50,
                    ctbta: 12.75,
                    cpwa: 8.25,
                    rateDetails: [],
                });

            expect(response.status).toBe(400);
            expect(response.body.success).toBe(false);
        });

        it('should reject rate creation without rateDetails', async () => {
            const response = await request(app)
                .post('/api/rates')
                .send({
                    date: '2026-03-14',
                    vencob: 45.50,
                    ctbta: 12.75,
                    cpwa: 8.25,
                });

            expect(response.status).toBe(400);
            expect(response.body.success).toBe(false);
        });

        it('should reject rate creation with invalid henTypeId', async () => {
            const response = await request(app)
                .post('/api/rates')
                .send({
                    date: '2026-03-14',
                    vencob: 45.50,
                    ctbta: 12.75,
                    cpwa: 8.25,
                    rateDetails: [
                        {
                            henTypeId: 9999, // Non-existent hen type
                            tentativeRate: 120.00,
                            avgWeightPerHen: 2.50,
                        },
                    ],
                });

            expect(response.status).toBe(404);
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

        it('should return all rates with details', async () => {
            const henType = await HenType.create({
                code: 'broiler',
                name: 'Broiler',
            });

            // Create two rates
            await request(app)
                .post('/api/rates')
                .send({
                    date: '2026-03-14',
                    vencob: 45.50,
                    ctbta: 12.75,
                    cpwa: 8.25,
                    rateDetails: [
                        {
                            henTypeId: henType.id,
                            tentativeRate: 120.00,
                            avgWeightPerHen: 2.50,
                        },
                    ],
                });

            await request(app)
                .post('/api/rates')
                .send({
                    date: '2026-03-15',
                    vencob: 50.00,
                    ctbta: 15.00,
                    cpwa: 10.00,
                    rateDetails: [
                        {
                            henTypeId: henType.id,
                            tentativeRate: 125.00,
                            avgWeightPerHen: 2.50,
                        },
                    ],
                });

            const response = await request(app).get('/api/rates');

            expect(response.status).toBe(200);
            expect(response.body.success).toBe(true);
            expect(response.body.count).toBe(2);
            expect(response.body.data.length).toBe(2);
            expect(response.body.data[0].rateDetails).toBeDefined();
        });
    });

    describe('GET /api/rates/:id - Get Rate by ID', () => {
        it('should return rate by ID with details', async () => {
            const henType = await HenType.create({
                code: 'broiler',
                name: 'Broiler',
            });

            const createResponse = await request(app)
                .post('/api/rates')
                .send({
                    date: '2026-03-14',
                    vencob: 45.50,
                    ctbta: 12.75,
                    cpwa: 8.25,
                    rateDetails: [
                        {
                            henTypeId: henType.id,
                            tentativeRate: 120.00,
                            avgWeightPerHen: 2.50,
                        },
                    ],
                });

            const rateId = createResponse.body.data.id;

            const response = await request(app).get(`/api/rates/${rateId}`);

            expect(response.status).toBe(200);
            expect(response.body.success).toBe(true);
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
        it('should update rate fields', async () => {
            const henType = await HenType.create({
                code: 'broiler',
                name: 'Broiler',
            });

            const createResponse = await request(app)
                .post('/api/rates')
                .send({
                    date: '2026-03-14',
                    vencob: 45.50,
                    ctbta: 12.75,
                    cpwa: 8.25,
                    rateDetails: [
                        {
                            henTypeId: henType.id,
                            tentativeRate: 120.00,
                            avgWeightPerHen: 2.50,
                        },
                    ],
                });

            const rateId = createResponse.body.data.id;

            const response = await request(app)
                .put(`/api/rates/${rateId}`)
                .send({
                    vencob: 50.00,
                    ctbta: 15.00,
                });

            expect(response.status).toBe(200);
            expect(response.body.success).toBe(true);
            expect(Number(response.body.data.vencob)).toBe(50.00);
            expect(Number(response.body.data.ctbta)).toBe(15.00);
            expect(Number(response.body.data.cpwa)).toBe(8.25); // unchanged
        });

        it('should update rate details', async () => {
            const henType1 = await HenType.create({
                code: 'broiler',
                name: 'Broiler',
            });

            const henType2 = await HenType.create({
                code: 'layer',
                name: 'Layer',
            });

            const createResponse = await request(app)
                .post('/api/rates')
                .send({
                    date: '2026-03-14',
                    vencob: 45.50,
                    ctbta: 12.75,
                    cpwa: 8.25,
                    rateDetails: [
                        {
                            henTypeId: henType1.id,
                            tentativeRate: 120.00,
                            avgWeightPerHen: 2.50,
                        },
                    ],
                });

            const rateId = createResponse.body.data.id;

            const response = await request(app)
                .put(`/api/rates/${rateId}`)
                .send({
                    rateDetails: [
                        {
                            henTypeId: henType1.id,
                            tentativeRate: 125.00,
                            avgWeightPerHen: 2.55,
                        },
                        {
                            henTypeId: henType2.id,
                            tentativeRate: 95.00,
                            avgWeightPerHen: 1.80,
                        },
                    ],
                });

            expect(response.status).toBe(200);
            expect(response.body.data.rateDetails.length).toBe(2);
        });

        it('should return 404 for non-existent rate', async () => {
            const response = await request(app)
                .put('/api/rates/9999')
                .send({
                    vencob: 50.00,
                });

            expect(response.status).toBe(404);
            expect(response.body.success).toBe(false);
        });
    });

    describe('DELETE /api/rates/:id - Delete Rate', () => {
        it('should soft delete a rate', async () => {
            const henType = await HenType.create({
                code: 'broiler',
                name: 'Broiler',
            });

            const createResponse = await request(app)
                .post('/api/rates')
                .send({
                    date: '2026-03-14',
                    vencob: 45.50,
                    ctbta: 12.75,
                    cpwa: 8.25,
                    rateDetails: [
                        {
                            henTypeId: henType.id,
                            tentativeRate: 120.00,
                            avgWeightPerHen: 2.50,
                        },
                    ],
                });

            const rateId = createResponse.body.data.id;

            const deleteResponse = await request(app).delete(`/api/rates/${rateId}`);

            expect(deleteResponse.status).toBe(200);
            expect(deleteResponse.body.success).toBe(true);

            // Verify rate is soft deleted
            const getResponse = await request(app).get(`/api/rates/${rateId}`);
            expect(getResponse.status).toBe(404);

            // Verify other rates are not affected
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
