const request = require('supertest');
const app = require('../../app');
const { sequelize, Vehicle } = require('../../models');

describe('Vehicle API Endpoints', () => {
    let createdVehicleId;
    const testVehicle = {
        registrationNumber: 'TEST-VEH-001',
        vehicleType: 'pickup',
        make: 'Toyota',
        model: 'Hilux',
        year: 2022,
        henCapacity: 500,
        status: 'Active'
    };

    beforeAll(async () => {
        // Ensure clean state for this test run
        await Vehicle.destroy({ where: { registrationNumber: testVehicle.registrationNumber }, force: true });
    });

    afterAll(async () => {
        // Cleanup
        if (createdVehicleId) {
            await Vehicle.destroy({ where: { id: createdVehicleId }, force: true });
        }
        await Vehicle.destroy({ where: { registrationNumber: 'CONC-VEH-1' }, force: true });
        await Vehicle.destroy({ where: { registrationNumber: 'CONC-VEH-2' }, force: true });
        await sequelize.close();
    });

    describe('POST /api/vehicles (Create)', () => {
        it('should successfully create a new vehicle with valid fields', async () => {
            const res = await request(app).post('/api/vehicles').send(testVehicle);
            expect(res.status).toBe(201);
            expect(res.body.success).toBe(true);
            expect(res.body.data.registrationNumber).toBe(testVehicle.registrationNumber);

            createdVehicleId = res.body.data.id;

            // Verify DB State
            const dbRecord = await Vehicle.findByPk(createdVehicleId);
            expect(dbRecord).not.toBeNull();
            expect(dbRecord.registrationNumber).toBe(testVehicle.registrationNumber);
        });

        it('should fail to create a vehicle with missing required fields (registrationNumber)', async () => {
            const invalidVehicle = { vehicleType: 'pickup' };
            const res = await request(app).post('/api/vehicles').send(invalidVehicle);
            expect(res.status).toBe(400);
            expect(res.body.success).toBe(false);
            expect(res.body.error).toMatch(/Validation Error/i);
        });

        it('should fail to create a duplicate vehicle (registrationNumber)', async () => {
            const res = await request(app).post('/api/vehicles').send(testVehicle);
            expect([400, 409]).toContain(res.status);
            expect(res.body.success).toBe(false);
        });

        it('should fail with invalid data type/validation (vehicleType)', async () => {
            const invalidTypeVehicle = { ...testVehicle, registrationNumber: 'TEST-VEH-002', vehicleType: 'airplane' };
            const res = await request(app).post('/api/vehicles').send(invalidTypeVehicle);
            expect(res.status).toBe(400);
            expect(res.body.error).toMatch(/Validation Error/i);
        });

        it('should fail on invalid capacity (henCapacity < 0)', async () => {
            const negativeCapacity = { ...testVehicle, registrationNumber: 'TEST-VEH-003', henCapacity: -50 };
            const res = await request(app).post('/api/vehicles').send(negativeCapacity);
            expect(res.status).toBe(400);
            expect(res.body.error).toMatch(/Validation Error/i);
        });

        it('should handle concurrent create requests properly', async () => {
            const req1 = request(app).post('/api/vehicles').send({ ...testVehicle, registrationNumber: 'CONC-VEH-1' });
            const req2 = request(app).post('/api/vehicles').send({ ...testVehicle, registrationNumber: 'CONC-VEH-2' });

            const [res1, res2] = await Promise.all([req1, req2]);
            expect(res1.status).toBe(201);
            expect(res2.status).toBe(201);
            expect(res1.body.data.id).not.toBe(res2.body.data.id);
        });
    });

    describe('GET /api/vehicles (Read)', () => {
        it('should fetch all vehicles', async () => {
            const res = await request(app).get('/api/vehicles');
            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(Array.isArray(res.body.data)).toBe(true);
            expect(res.body.data.length).toBeGreaterThanOrEqual(1);
        });

        it('should fetch vehicle by ID', async () => {
            const res = await request(app).get(`/api/vehicles/${createdVehicleId}`);
            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.data.id).toBe(createdVehicleId);
            expect(res.body.data.registrationNumber).toBe(testVehicle.registrationNumber);
        });

        it('should return 404 for non-existing vehicle', async () => {
            const res = await request(app).get('/api/vehicles/999999');
            expect(res.status).toBe(404);
            expect(res.body.success).toBe(false);
            expect(res.body.message).toBe('Vehicle not found');
        });
    });

    describe('PUT /api/vehicles/:id (Update)', () => {
        it('should successfully perform a full/partial update on existing vehicle', async () => {
            const updateData = { make: 'Ford', model: 'Ranger' };
            const res = await request(app).put(`/api/vehicles/${createdVehicleId}`).send(updateData);
            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.data.make).toBe(updateData.make);
            expect(res.body.data.model).toBe(updateData.model);

            const dbRecord = await Vehicle.findByPk(createdVehicleId);
            expect(dbRecord.make).toBe(updateData.make);
            expect(dbRecord.model).toBe(updateData.model);
        });

        it('should return 400 when updating with invalid data', async () => {
            const invalidUpdate = { vehicleType: 'boat' };
            const res = await request(app).put(`/api/vehicles/${createdVehicleId}`).send(invalidUpdate);
            expect(res.status).toBe(400);
            expect(res.body.success).toBe(false);
        });

        it('should return 404 when updating non-existing vehicle', async () => {
            const res = await request(app).put(`/api/vehicles/999999`).send({ make: 'Tesla' });
            expect(res.status).toBe(404);
            expect(res.body.success).toBe(false);
        });
    });

    describe('DELETE /api/vehicles/:id (Delete)', () => {
        it('should soft-delete an existing vehicle successfully', async () => {
            const res = await request(app).delete(`/api/vehicles/${createdVehicleId}`);
            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);

            // Verify DB State (Soft Delete implies record is "gone" from normal queries)
            const dbRecord = await Vehicle.findByPk(createdVehicleId);
            expect(dbRecord).toBeNull();

            // Check paranoid existence
            const deletedDbRecord = await Vehicle.findByPk(createdVehicleId, { paranoid: false });
            expect(deletedDbRecord).not.toBeNull();
            expect(deletedDbRecord.deletedAt).not.toBeNull();
        });

        it('should return 404 for double delete', async () => {
            // Already soft deleted above
            const res = await request(app).delete(`/api/vehicles/${createdVehicleId}`);
            expect(res.status).toBe(404);
            expect(res.body.success).toBe(false);
            expect(res.body.message).toBe('Vehicle not found');
        });

        it('should return 404 when deleting an originally non-existing record', async () => {
            const res = await request(app).delete(`/api/vehicles/999999`);
            expect(res.status).toBe(404);
            expect(res.body.success).toBe(false);
        });
    });
});
