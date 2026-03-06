const request = require('supertest');
const app = require('../../app');
const { sequelize, DeliveryExpense, PoultryOrder, PoultryFarm, Vehicle, User } = require('../../models');

describe('Delivery Expense API Endpoints', () => {
    let createdFarm, createdVehicle, createdUser, createdPoultryOrder;
    let createdExpenseId;

    beforeAll(async () => {
        // Cleanup
        await DeliveryExpense.destroy({ where: { poultryOrderCode: { [sequelize.Sequelize.Op.like]: 'EXP-PO-%' } }, force: true });
        await PoultryOrder.destroy({ where: { poultryFarmId: { [sequelize.Sequelize.Op.gt]: 0 } }, force: true });
        await PoultryFarm.destroy({ where: { code: 'EXP-FARM-1' }, force: true });
        await Vehicle.destroy({ where: { registrationNumber: 'EXP-VEH-1' }, force: true });
        await User.destroy({ where: { username: 'exp-driver' }, force: true });

        // Setup relations
        createdFarm = await PoultryFarm.create({ code: 'EXP-FARM-1', name: 'Expense Farm' });
        createdVehicle = await Vehicle.create({ registrationNumber: 'EXP-VEH-1', vehicleType: 'pickup', henCapacity: 1000 });
        createdUser = await User.create({
            username: 'exp-driver',
            firstName: 'Exp',
            lastName: 'Driver',
            email: 'expdriver@ex.com',
            phone: '444',
            role: 'driver'
        });

        // Create a poultry order in 'Delivered' status
        createdPoultryOrder = await PoultryOrder.create({
            poultryOrderCode: `EXP-PO-${Date.now()}`,
            date: new Date(),
            poultryFarmId: createdFarm.id,
            poultryFarmName: createdFarm.name,
            vehicleId: createdVehicle.id,
            driverId: createdUser.id,
            birds: 100,
            totalWeight: 200,
            tentativePrice: 150,
            billingPrice: 145,
            status: 'Delivered' // Required for expenses
        });
    });

    afterAll(async () => {
        if (createdExpenseId) await DeliveryExpense.destroy({ where: { id: createdExpenseId }, force: true });
        if (createdPoultryOrder) await PoultryOrder.destroy({ where: { id: createdPoultryOrder.id }, force: true });
        if (createdFarm) await PoultryFarm.destroy({ where: { id: createdFarm.id }, force: true });
        if (createdVehicle) await Vehicle.destroy({ where: { id: createdVehicle.id }, force: true });
        if (createdUser) await User.destroy({ where: { id: createdUser.id }, force: true });
        await sequelize.close();
    });

    describe('POST /api/delivery-expenses (Create)', () => {
        it('should successfully create a new expense record', async () => {
            const data = {
                poultryOrderId: createdPoultryOrder.id,
                tiffin: 10,
                lunch: 50,
                tea: 5,
                startKm: 1000,
                endKm: 1100,
                notes: 'Fuel and food'
            };
            const res = await request(app).post('/api/delivery-expenses').send(data);

            if (res.status !== 201) console.error('EXP POST fail:', JSON.stringify(res.body, null, 2));
            expect(res.status).toBe(201);
            expect(res.body.success).toBe(true);
            expect(Number(res.body.data.tiffin)).toBe(data.tiffin);
            expect(Number(res.body.data.totalExpense)).toBe(data.tiffin + data.lunch + data.tea);

            createdExpenseId = res.body.data.id;

            // Verify DB State
            const dbRecord = await DeliveryExpense.findByPk(createdExpenseId);
            expect(dbRecord).not.toBeNull();
            expect(Number(dbRecord.startKm)).toBe(data.startKm);
        });

        it('should fail if poultryOrderId is missing', async () => {
            const res = await request(app).post('/api/delivery-expenses').send({ startKm: 0, endKm: 10 });
            expect(res.status).toBe(400);
        });

        it('should fail if endKm < startKm', async () => {
            const res = await request(app).post('/api/delivery-expenses').send({
                poultryOrderId: createdPoultryOrder.id,
                startKm: 100,
                endKm: 50
            });
            expect(res.status).toBe(400);
            expect(res.body.message).toMatch(/End KM must be greater/i);
        });

        it('should fail if an expense already exists for the order', async () => {
            const res = await request(app).post('/api/delivery-expenses').send({
                poultryOrderId: createdPoultryOrder.id,
                startKm: 100,
                endKm: 200
            });
            expect(res.status).toBe(409);
        });
    });

    describe('GET /api/delivery-expenses (Read)', () => {
        it('should fetch all expenses', async () => {
            const res = await request(app).get('/api/delivery-expenses');
            expect(res.status).toBe(200);
            expect(Array.isArray(res.body.data)).toBe(true);
        });

        it('should fetch expense by ID', async () => {
            if (!createdExpenseId) return true;
            const res = await request(app).get(`/api/delivery-expenses/${createdExpenseId}`);
            expect(res.status).toBe(200);
            expect(res.body.data.id).toBe(createdExpenseId);
        });
    });

    describe('PUT /api/delivery-expenses/:id (Update)', () => {
        it('should successfully update an expense record', async () => {
            if (!createdExpenseId) return true;
            const res = await request(app).put(`/api/delivery-expenses/${createdExpenseId}`).send({ lunch: 100 });
            expect(res.status).toBe(200);
            expect(Number(res.body.data.lunch)).toBe(100);
        });

        it('should fail if mandatory km check fails on update', async () => {
            if (!createdExpenseId) return true;
            const res = await request(app).put(`/api/delivery-expenses/${createdExpenseId}`).send({ endKm: 10 });
            expect(res.status).toBe(400);
        });
    });

    describe('DELETE /api/delivery-expenses/:id (Delete)', () => {
        it('should delete an expense record', async () => {
            if (!createdExpenseId) return true;
            const res = await request(app).delete(`/api/delivery-expenses/${createdExpenseId}`);
            expect(res.status).toBe(200);

            const dbRecord = await DeliveryExpense.findByPk(createdExpenseId);
            expect(dbRecord).toBeNull();
        });
    });
});
