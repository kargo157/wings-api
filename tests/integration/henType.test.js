const request = require('supertest');
const app = require('../../app');
const { sequelize, HenType } = require('../../models');

describe('Hen Type API Endpoints', () => {
    let createdHenTypeId;
    const testHenType = {
        code: 'TEST-HEN-001',
        name: 'Test Golden Hen',
        description: 'Test Description'
    };

    beforeAll(async () => {
        // Clean state
        await HenType.destroy({ where: { code: testHenType.code }, force: true });
    });

    afterAll(async () => {
        if (createdHenTypeId) {
            await HenType.destroy({ where: { id: createdHenTypeId }, force: true });
        }
        await HenType.destroy({ where: { code: 'CONC-HEN-1' }, force: true });
        await HenType.destroy({ where: { code: 'CONC-HEN-2' }, force: true });
        await sequelize.close();
    });

    describe('POST /api/hen-types (Create)', () => {
        it('should successfully create a new hen type with valid fields', async () => {
            const res = await request(app).post('/api/hen-types').send(testHenType);
            expect(res.status).toBe(201);
            expect(res.body.success).toBe(true);
            expect(res.body.data.code).toBe(testHenType.code);
            expect(res.body.data.name).toBe(testHenType.name);

            createdHenTypeId = res.body.data.id;

            // Verify DB State
            const dbRecord = await HenType.findByPk(createdHenTypeId);
            expect(dbRecord).not.toBeNull();
            expect(dbRecord.code).toBe(testHenType.code);
        });

        it('should fail to create a hen type with missing required fields (name)', async () => {
            const invalidHenType = { code: 'TEST-HEN-002' };
            const res = await request(app).post('/api/hen-types').send(invalidHenType);
            expect(res.status).toBe(400);
            expect(res.body.success).toBe(false);
            expect(res.body.error).toMatch(/Validation Error/i);
        });

        it('should fail to create a duplicate hen type (code)', async () => {
            const res = await request(app).post('/api/hen-types').send(testHenType);
            expect([400, 409]).toContain(res.status);
            expect(res.body.success).toBe(false);
        });

        it('should handle concurrent create requests properly', async () => {
            const req1 = request(app).post('/api/hen-types').send({ ...testHenType, code: 'CONC-HEN-1' });
            const req2 = request(app).post('/api/hen-types').send({ ...testHenType, code: 'CONC-HEN-2' });

            const [res1, res2] = await Promise.all([req1, req2]);
            expect(res1.status).toBe(201);
            expect(res2.status).toBe(201);
            expect(res1.body.data.id).not.toBe(res2.body.data.id);
        });
    });

    describe('GET /api/hen-types (Read)', () => {
        it('should fetch all hen types', async () => {
            const res = await request(app).get('/api/hen-types');
            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(Array.isArray(res.body.data)).toBe(true);
        });

        it('should fetch hen type by ID', async () => {
            const res = await request(app).get(`/api/hen-types/${createdHenTypeId}`);
            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.data.id).toBe(createdHenTypeId);
            expect(res.body.data.code).toBe(testHenType.code);
        });

        it('should return 404 for non-existing hen type', async () => {
            const res = await request(app).get('/api/hen-types/999999');
            expect(res.status).toBe(404);
            expect(res.body.success).toBe(false);
            expect(res.body.message).toBe('Hen type not found');
        });
    });

    describe('PUT /api/hen-types/:id (Update)', () => {
        it('should successfully perform a full/partial update on existing hen type', async () => {
            const updateData = { name: 'Updated Hen Name' };
            const res = await request(app).put(`/api/hen-types/${createdHenTypeId}`).send(updateData);
            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.data.name).toBe(updateData.name);

            const dbRecord = await HenType.findByPk(createdHenTypeId);
            expect(dbRecord.name).toBe(updateData.name);
        });

        it('should return 404 when updating non-existing hen type', async () => {
            const res = await request(app).put(`/api/hen-types/999999`).send({ name: 'New Name' });
            expect(res.status).toBe(404);
            expect(res.body.success).toBe(false);
            expect(res.body.message).toBe('Hen type not found');
        });
    });

    describe('DELETE /api/hen-types/:id (Delete)', () => {
        it('should hard-delete an existing hen type successfully', async () => {
            const res = await request(app).delete(`/api/hen-types/${createdHenTypeId}`);
            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);

            // Verify DB State (Hard Delete implies record is "gone")
            const dbRecord = await HenType.findByPk(createdHenTypeId);
            expect(dbRecord).toBeNull();
        });

        it('should return 404 for double delete', async () => {
            // Already hard deleted above
            const res = await request(app).delete(`/api/hen-types/${createdHenTypeId}`);
            expect(res.status).toBe(404);
            expect(res.body.success).toBe(false);
            expect(res.body.message).toBe('Hen type not found');
        });

        it('should return 404 when deleting an originally non-existing record', async () => {
            const res = await request(app).delete(`/api/hen-types/999999`);
            expect(res.status).toBe(404);
            expect(res.body.success).toBe(false);
        });
    });
});
