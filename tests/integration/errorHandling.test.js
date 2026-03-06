const request = require('supertest');
const app = require('../../app');
const { sequelize, Shop, PoultryOrder, PoultryFarm, User, Vehicle, ShopOrder, Delivery } = require('../../models');

describe('Global Error Handling & Complex Scenarios Unique', () => {
    let createdFarm, createdVehicle, createdUser;

    beforeAll(async () => {
        const uId = Date.now() + Math.floor(Math.random() * 1002);
        const prefix = `ERR${uId}`;

        createdFarm = await PoultryFarm.create({ code: `${prefix}F`, name: 'Error Farm' });
        createdVehicle = await Vehicle.create({ registrationNumber: `${prefix}V`, vehicleType: 'pickup', henCapacity: 1000 });
        createdUser = await User.create({
            username: `${prefix}U`,
            firstName: 'Err',
            lastName: 'User',
            email: `${prefix}@ex.com`,
            phone: '1234567890',
            role: 'admin'
        });
    });

    afterAll(async () => {
        if (createdFarm) await PoultryOrder.destroy({ where: { poultryFarmId: createdFarm.id }, force: true });
        if (createdFarm) await PoultryFarm.destroy({ where: { id: createdFarm.id }, force: true });
        if (createdVehicle) await Vehicle.destroy({ where: { id: createdVehicle.id }, force: true });
        if (createdUser) await User.destroy({ where: { id: createdUser.id }, force: true });
        await sequelize.close();
    });

    describe('Sequelize Validation Errors', () => {
        it('should trigger ValidationError (SequelizeValidationError) on PoultryOrder create', async () => {
            const res = await request(app).post('/api/poultry-orders').send({
                date: new Date(),
                poultryFarmId: createdFarm.id,
                poultryFarmName: createdFarm.name,
                birds: 0, // Should trigger min: 1 validation
                totalWeight: 200,
                tentativePrice: 150,
                billingPrice: 145,
                vehicleId: createdVehicle.id,
                driverId: createdUser.id
            });
            expect(res.status).toBe(400);
            expect(res.body.error).toBe('Validation Error');
        });
    });

    describe('Delivery Controller Complex Branches', () => {
        it('should fail with 400 if orderId does not exist (FK Violation)', async () => {
            const res = await request(app).post('/api/deliveries').send({
                orderId: '00000000-0000-0000-0000-000000000000',
                status: 'Ghost'
            });
            expect(res.status).toBe(400);
        });
    });
});
