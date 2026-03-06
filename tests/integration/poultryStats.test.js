const request = require('supertest');
const app = require('../../app');
const { sequelize, PoultryOrder, PoultryFarm, Vehicle, User } = require('../../models');

describe('Poultry Stats API Endpoints', () => {
    let createdFarm, createdVehicle, createdUser, createdPoultryOrder;

    beforeAll(async () => {
        // Cleanup all
        await PoultryOrder.destroy({ where: { poultryFarmId: { [sequelize.Sequelize.Op.gt]: 0 } }, force: true });
        await PoultryFarm.destroy({ where: { code: 'STATS-FARM' }, force: true });
        await Vehicle.destroy({ where: { registrationNumber: 'STATS-VEH' }, force: true });
        await User.destroy({ where: { username: 'stats-driver' }, force: true });

        // Setup relations
        createdFarm = await PoultryFarm.create({ code: 'STATS-FARM', name: 'Stats Farm' });
        createdVehicle = await Vehicle.create({ registrationNumber: 'STATS-VEH', vehicleType: 'pickup', henCapacity: 1000 });
        createdUser = await User.create({
            username: 'stats-driver',
            firstName: 'Stats',
            lastName: 'Driver',
            email: 'statsdriver@ex.com',
            phone: '555',
            role: 'driver'
        });

        // Create a poultry order in 'Delivered' status
        createdPoultryOrder = await PoultryOrder.create({
            poultryOrderCode: `STATS-PO-${Date.now()}`,
            date: new Date(),
            poultryFarmId: createdFarm.id,
            poultryFarmName: createdFarm.name,
            vehicleId: createdVehicle.id,
            driverId: createdUser.id,
            birds: 100,
            totalWeight: 200,
            tentativePrice: 150,
            billingPrice: 145,
            status: 'Delivered'
        });
    });

    afterAll(async () => {
        if (createdPoultryOrder) await PoultryOrder.destroy({ where: { id: createdPoultryOrder.id }, force: true });
        if (createdFarm) await PoultryFarm.destroy({ where: { id: createdFarm.id }, force: true });
        if (createdVehicle) await Vehicle.destroy({ where: { id: createdVehicle.id }, force: true });
        if (createdUser) await User.destroy({ where: { id: createdUser.id }, force: true });
        await sequelize.close();
    });

    describe('GET /api/poultry-stats', () => {
        it('should successfully fetch summary statistics', async () => {
            const res = await request(app).get('/api/poultry-stats');
            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);

            const stats = res.body.data;
            expect(stats.totalOrders).toBeGreaterThanOrEqual(1);
            expect(stats.totalBirds).toBeGreaterThanOrEqual(100);
            expect(stats.totalWeight).toBeGreaterThanOrEqual(200);
            expect(stats.averageBirdWeight).toBe(2); // 200/100
        });
    });
});
