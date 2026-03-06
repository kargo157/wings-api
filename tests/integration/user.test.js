const request = require('supertest');
const app = require('../../app');
const { sequelize, User } = require('../../models');

describe('User API Endpoints', () => {
    let createdUserId;
    const testUser = {
        username: 'testuser_integration',
        firstName: 'Test',
        lastName: 'User',
        email: 'testuser@example.com',
        phone: '1234567890',
        role: 'user',
        status: 'Active'
    };

    beforeAll(async () => {
        // Ensure starting clean for these exact tests
        await User.destroy({ where: { username: testUser.username }, force: true });
    });

    afterAll(async () => {
        // Cleanup after all tests
        if (createdUserId) {
            await User.destroy({ where: { id: createdUserId }, force: true });
        }
        await User.destroy({ where: { username: 'concurrent1' }, force: true });
        await User.destroy({ where: { username: 'concurrent2' }, force: true });
        await sequelize.close();
    });

    describe('POST /api/users (Create)', () => {
        it('should successfully create a new user with valid fields', async () => {
            const res = await request(app).post('/api/users').send(testUser);
            expect(res.status).toBe(201);
            expect(res.body.success).toBe(true);
            expect(res.body.data.username).toBe(testUser.username);
            expect(res.body.data.email).toBe(testUser.email);

            createdUserId = res.body.data.id;

            // Verify DB State
            const dbRecord = await User.findByPk(createdUserId);
            expect(dbRecord).not.toBeNull();
            expect(dbRecord.username).toBe(testUser.username);
        });

        it('should fail to create a user with missing required fields', async () => {
            const invalidUser = { firstName: 'NoUsername' };
            const res = await request(app).post('/api/users').send(invalidUser);
            expect(res.status).toBe(400); // Bad Request (Sequelize Validation Error thrown)
            expect(res.body.success).toBe(false);
        });

        it('should fail to create a duplicate user (username)', async () => {
            const duplicateUser = { ...testUser, email: 'different@example.com' };
            const res = await request(app).post('/api/users').send(duplicateUser);
            expect([400, 409]).toContain(res.status);
            expect(res.body.success).toBe(false);
        });

        it('should fail with invalid data type/validation (role)', async () => {
            const invalidRoleUser = { ...testUser, username: 'newuser1', email: 'new1@ex.com', role: 'superadmin' };
            const res = await request(app).post('/api/users').send(invalidRoleUser);
            expect(res.status).toBe(400);
            expect(res.body.error).toMatch(/Validation Error/i);
        });

        it('should fail on invalid JSON payload', async () => {
            const res = await request(app)
                .post('/api/users')
                .set('Content-Type', 'application/json')
                .send('{"username": "bad json'); // missing quote & bracket
            expect(res.status).toBe(400); // SyntaxError middleware
        });

        it('should handle concurrent create requests properly', async () => {
            const req1 = request(app).post('/api/users').send({ ...testUser, username: 'concurrent1', email: 'c1@ex.com' });
            const req2 = request(app).post('/api/users').send({ ...testUser, username: 'concurrent2', email: 'c2@ex.com' });

            const [res1, res2] = await Promise.all([req1, req2]);
            expect(res1.status).toBe(201);
            expect(res2.status).toBe(201);
            expect(res1.body.data.id).not.toBe(res2.body.data.id);
        });
    });

    describe('GET /api/users (Read)', () => {
        it('should fetch all users', async () => {
            const res = await request(app).get('/api/users');
            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(Array.isArray(res.body.data)).toBe(true);
            expect(res.body.data.length).toBeGreaterThanOrEqual(1);
        });

        it('should fetch user by ID', async () => {
            const res = await request(app).get(`/api/users/${createdUserId}`);
            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.data.id).toBe(createdUserId);
            expect(res.body.data.fullName).toBe(`${testUser.firstName} ${testUser.lastName}`); // Virtual field check
        });

        it('should return 404 for non-existing user', async () => {
            const res = await request(app).get('/api/users/999999');
            expect(res.status).toBe(404);
            expect(res.body.success).toBe(false);
        });

        it('should handle invalid ID format (string instead of int)', async () => {
            const res = await request(app).get('/api/users/invalid-id');
            // Depending on Postgres/Sequelize, this might throw a syntax error which is a 400 or 500
            expect([400, 500]).toContain(res.status);
            expect(res.body.success).toBe(false);
        });
    });

    describe('PUT /api/users/:id (Update)', () => {
        it('should successfully perform a full/partial update on existing user', async () => {
            const updateData = { phone: '0987654321', firstName: 'Updated' };
            const res = await request(app).put(`/api/users/${createdUserId}`).send(updateData);
            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.data.phone).toBe(updateData.phone);
            expect(res.body.data.firstName).toBe(updateData.firstName);

            const dbRecord = await User.findByPk(createdUserId);
            expect(dbRecord.phone).toBe(updateData.phone);
            expect(dbRecord.firstName).toBe(updateData.firstName);
        });

        it('should return 400 when updating with invalid data', async () => {
            const invalidUpdate = { role: 'invalid_role' };
            const res = await request(app).put(`/api/users/${createdUserId}`).send(invalidUpdate);
            expect(res.status).toBe(400);
            expect(res.body.success).toBe(false);
        });

        it('should return 404 when updating non-existing user', async () => {
            const res = await request(app).put(`/api/users/999999`).send({ firstName: 'Ghost' });
            expect(res.status).toBe(404);
            expect(res.body.success).toBe(false);
            expect(res.body.message).toBe('User not found');
        });
    });

    describe('DELETE /api/users/:id (Delete)', () => {
        it('should soft-delete an existing user successfully', async () => {
            const res = await request(app).delete(`/api/users/${createdUserId}`);
            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);

            // Verify DB State (Soft Delete implies record is "gone" from normal queries)
            const dbRecord = await User.findByPk(createdUserId);
            expect(dbRecord).toBeNull();

            // Check paranoid existence
            const deletedDbRecord = await User.findByPk(createdUserId, { paranoid: false });
            expect(deletedDbRecord).not.toBeNull();
            expect(deletedDbRecord.deletedAt).not.toBeNull();
        });

        it('should return 404 for double delete', async () => {
            // Already soft deleted above
            const res = await request(app).delete(`/api/users/${createdUserId}`);
            expect(res.status).toBe(404);
            expect(res.body.success).toBe(false);
            expect(res.body.message).toBe('User not found');
        });

        it('should return 404 when deleting an originally non-existing record', async () => {
            const res = await request(app).delete(`/api/users/999999`);
            expect(res.status).toBe(404);
            expect(res.body.success).toBe(false);
        });
    });
});
