const request = require('supertest');
const app = require('../../app');
const { sequelize, PoultryFarm } = require('../../models');

describe('Poultry Farm API Endpoints', () => {
    let createdFarmId;
    const testFarm = {
        code: 'TEST-FARM-001',
        name: 'Test Poultry Farm',
        location: '123 Fake Street',
        owner: 'John Doe',
        pointOfContactName: 'Jane Smith',
        pointOfContactPhone: '9876543210',
        phone: '1234567890',
        status: 'Active'
    };

    beforeAll(async () => {
        // Clean state
        await PoultryFarm.destroy({ where: { code: testFarm.code } });
    });

    afterAll(async () => {
        if (createdFarmId) {
            await PoultryFarm.destroy({ where: { id: createdFarmId } });
        }
        await PoultryFarm.destroy({ where: { code: 'CONC-FARM-1' } });
        await PoultryFarm.destroy({ where: { code: 'CONC-FARM-2' } });
        await sequelize.close();
    });

    describe('POST /api/poultry-farms (Create)', () => {
        it('should successfully create a new poultry farm with valid fields', async () => {
            const res = await request(app).post('/api/poultry-farms').send(testFarm);
            expect(res.status).toBe(201);
            expect(res.body.success).toBe(true);
            expect(res.body.data.code).toBe(testFarm.code);
            expect(res.body.data.name).toBe(testFarm.name);

            createdFarmId = res.body.data.id;

            // Verify DB State
            const dbRecord = await PoultryFarm.findByPk(createdFarmId);
            expect(dbRecord).not.toBeNull();
            expect(dbRecord.code).toBe(testFarm.code);
        });

        it('should fail to create a poultry farm with missing required fields (name)', async () => {
            const invalidFarm = { code: 'TEST-FARM-002' };
            const res = await request(app).post('/api/poultry-farms').send(invalidFarm);
            expect(res.status).toBe(400);
            expect(res.body.success).toBe(false);
            expect(res.body.error).toMatch(/Validation Error/i);
        });

        it('should fail to create a duplicate farm (code)', async () => {
            const res = await request(app).post('/api/poultry-farms').send(testFarm);
            expect([400, 409]).toContain(res.status);
            expect(res.body.success).toBe(false);
        });

        it('should handle concurrent create requests properly', async () => {
            const req1 = request(app).post('/api/poultry-farms').send({ ...testFarm, code: 'CONC-FARM-1' });
            const req2 = request(app).post('/api/poultry-farms').send({ ...testFarm, code: 'CONC-FARM-2' });

            const [res1, res2] = await Promise.all([req1, req2]);
            expect(res1.status).toBe(201);
            expect(res2.status).toBe(201);
            expect(res1.body.data.id).not.toBe(res2.body.data.id);
        });
    });

    describe('GET /api/poultry-farms (Read)', () => {
        it('should fetch all farms', async () => {
            const res = await request(app).get('/api/poultry-farms');
            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(Array.isArray(res.body.data)).toBe(true);
            expect(res.body.data.length).toBeGreaterThanOrEqual(1);
        });

        it('should fetch farm by ID', async () => {
            const res = await request(app).get(`/api/poultry-farms/${createdFarmId}`);
            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.data.id).toBe(createdFarmId);
            expect(res.body.data.code).toBe(testFarm.code);
        });

        it('should return 404 for non-existing farm', async () => {
            const res = await request(app).get('/api/poultry-farms/999999');
            expect(res.status).toBe(404);
            expect(res.body.success).toBe(false);
            expect(res.body.message).toBe('Poultry farm not found');
        });
    });

    describe('PUT /api/poultry-farms/:id (Update)', () => {
        it('should successfully perform a full/partial update on existing farm', async () => {
            const updateData = { name: 'Updated Farm Name' };
            const res = await request(app).put(`/api/poultry-farms/${createdFarmId}`).send(updateData);
            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.data.name).toBe(updateData.name);

            const dbRecord = await PoultryFarm.findByPk(createdFarmId);
            expect(dbRecord.name).toBe(updateData.name);
        });

        it('should return 404 when updating non-existing farm', async () => {
            const res = await request(app).put(`/api/poultry-farms/999999`).send({ name: 'New Name' });
            expect(res.status).toBe(404);
            expect(res.body.success).toBe(false);
            expect(res.body.message).toBe('Poultry farm not found');
        });
    });

    describe('DELETE /api/poultry-farms/:id (Delete)', () => {
        it('should hard-delete an existing farm successfully', async () => {
            const res = await request(app).delete(`/api/poultry-farms/${createdFarmId}`);
            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);

            // Verify DB State (Hard Delete implies record is "gone")
            const dbRecord = await PoultryFarm.findByPk(createdFarmId);
            expect(dbRecord).toBeNull();
        });

        it('should return 404 for double delete', async () => {
            // Already hard deleted above
            const res = await request(app).delete(`/api/poultry-farms/${createdFarmId}`);
            expect(res.status).toBe(404);
            expect(res.body.success).toBe(false);
            expect(res.body.message).toBe('Poultry farm not found');
        });

        it('should return 404 when deleting an originally non-existing record', async () => {
            const res = await request(app).delete(`/api/poultry-farms/999999`);
            expect(res.status).toBe(404);
            expect(res.body.success).toBe(false);
        });
    });
});
