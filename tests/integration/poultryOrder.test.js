const request = require('supertest');
const app = require('../../app');
const { sequelize, PoultryOrder, PoultryFarm, Vehicle, User } = require('../../models');

describe('Poultry Order API Endpoints', () => {
    let createdFarm, createdVehicle, createdUser;
    let createdOrderId;
    const testFarm = { code: 'T-FARM-1', name: 'T Farm' };

    let testOrder;

    beforeAll(async () => {
        // Prepare required relations
        await PoultryOrder.destroy({ where: { poultryFarmId: { [sequelize.Sequelize.Op.gt]: 0 } }, force: true });
        await PoultryFarm.destroy({ where: { code: testFarm.code }, force: true });
        await Vehicle.destroy({ where: { registrationNumber: 'T-VEH-1' }, force: true });
        await User.destroy({ where: { username: 'tdriver_po' }, force: true });

        createdFarm = await PoultryFarm.create(testFarm);
        createdVehicle = await Vehicle.create({ registrationNumber: 'T-VEH-1', vehicleType: 'pickup', henCapacity: 1000 });
        createdUser = await User.create({
            username: 'tdriver_po',
            firstName: 'T',
            lastName: 'Driver',
            email: 'tdriver@ex.com',
            phone: '123',
            role: 'driver'
        });

        testOrder = {
            date: new Date().toISOString(),
            poultryFarmId: createdFarm.id,
            poultryFarmName: createdFarm.name,
            vehicleId: createdVehicle.id,
            driverId: createdUser.id,
            birds: 100,
            totalWeight: 200.5,
            tentativePrice: 150,
            billingPrice: 145,
            status: 'Loaded'
        };
    });

    afterAll(async () => {
        if (createdOrderId) await PoultryOrder.destroy({ where: { id: createdOrderId }, force: true });
        if (createdFarm) await PoultryFarm.destroy({ where: { id: createdFarm.id }, force: true });
        if (createdVehicle) await Vehicle.destroy({ where: { id: createdVehicle.id }, force: true });
        if (createdUser) await User.destroy({ where: { id: createdUser.id }, force: true });
        await sequelize.close();
    });

    describe('POST /api/poultry-orders (Create)', () => {
        it('should successfully create a new poultry order', async () => {
            const res = await request(app).post('/api/poultry-orders').send(testOrder);
            expect(res.status).toBe(201);
            createdOrderId = res.body.data.id;
        });

        it('should fail if poultryFarmId is missing', async () => {
            const res = await request(app).post('/api/poultry-orders').send({ date: new Date().toISOString() });
            expect(res.status).toBe(400);
            expect(res.body.message).toBe('poultryFarmId is required');
        });

        it('should fail if vehicleId is missing', async () => {
            const res = await request(app).post('/api/poultry-orders').send({ poultryFarmId: createdFarm.id });
            expect(res.status).toBe(400);
            expect(res.body.message).toBe('vehicleId is required');
        });

        it('should fail if driverId is missing', async () => {
            const res = await request(app).post('/api/poultry-orders').send({ poultryFarmId: createdFarm.id, vehicleId: createdVehicle.id });
            expect(res.status).toBe(400);
            expect(res.body.message).toBe('driverId is required');
        });

        it('should fail if farmId does not exist', async () => {
            const res = await request(app).post('/api/poultry-orders').send({ ...testOrder, poultryFarmId: 999999 });
            expect(res.status).toBe(404);
            expect(res.body.message).toBe('Poultry farm not found');
        });

        it('should fail if vehicleId does not exist', async () => {
            const res = await request(app).post('/api/poultry-orders').send({ ...testOrder, vehicleId: 999999 });
            expect(res.status).toBe(404);
            expect(res.body.message).toBe('Vehicle not found');
        });

        it('should fail if driverId does not exist', async () => {
            const res = await request(app).post('/api/poultry-orders').send({ ...testOrder, driverId: 999999 });
            expect(res.status).toBe(404);
            expect(res.body.message).toBe('Driver not found');
        });
    });

    describe('GET /api/poultry-orders (Read)', () => {
        it('should fetch all orders', async () => {
            const res = await request(app).get('/api/poultry-orders');
            expect(res.status).toBe(200);
        });

        it('should fetch order by ID', async () => {
            const res = await request(app).get(`/api/poultry-orders/${createdOrderId}`);
            expect(res.status).toBe(200);
            expect(res.body.data.id).toBe(createdOrderId);
        });

        it('should return 404 for non-existing orderID', async () => {
            const res = await request(app).get('/api/poultry-orders/999999');
            expect(res.status).toBe(404);
        });
    });

    describe('PUT /api/poultry-orders/:id (Update)', () => {
        it('should successfully update existing order', async () => {
            const res = await request(app).put(`/api/poultry-orders/${createdOrderId}`).send({ status: 'Completed' });
            expect(res.status).toBe(200);
            expect(res.body.data.status).toBe('Completed');
        });
    });

    describe('DELETE /api/poultry-orders/:id (Delete)', () => {
        it('should delete existing order successfully', async () => {
            const res = await request(app).delete(`/api/poultry-orders/${createdOrderId}`);
            expect(res.status).toBe(200);
        });
    });
});
