const request = require('supertest');
const app = require('../../app');
const { sequelize, Shop, ShopOrder, Delivery, PoultryOrder, Vehicle, User, PoultryFarm } = require('../../models');

describe('Delivery Summary Edge Cases Unique', () => {
    let createdShop, createdOrder, createdPO, createdVehicle, createdUser, createdFarm;

    beforeAll(async () => {
        const uId = Date.now() + Math.floor(Math.random() * 1000);
        const prefix = `DS${uId}`;

        createdFarm = await PoultryFarm.create({ code: `${prefix}F`, name: 'DS Sum Farm' });
        createdShop = await Shop.create({ code: `${prefix}S`, name: 'DS Sum Shop' });
        createdVehicle = await Vehicle.create({ registrationNumber: `${prefix}V`, vehicleType: 'pickup', henCapacity: 1000 });
        createdUser = await User.create({
            username: `${prefix}U`, firstName: 'S', lastName: 'U',
            email: `${prefix}@ex.com`, phone: '1234567890', role: 'driver'
        });

        createdPO = await PoultryOrder.create({
            poultryOrderCode: `${prefix}PO`,
            date: new Date(),
            poultryFarmId: createdFarm.id,
            poultryFarmName: createdFarm.name,
            birds: 100,
            totalWeight: 200,
            tentativePrice: 100,
            billingPrice: 100,
            status: 'Loaded'
        });

        // Create order via API to ensure all transforms are applied
        const body = {
            shopCode: createdShop.code,
            shopName: createdShop.name,
            scheduledDeliveryDate: new Date(),
            orderDetails: [{ item: 'Hens', birdCount: 5, weightKg: 10 }]
        };
        const oRes = await request(app).post('/api/orders').send(body);
        createdOrder = oRes.body.data;

        await ShopOrder.update({
            poultryOrderCode: createdPO.poultryOrderCode,
            assignedVehicleId: createdVehicle.id,
            driverId: createdUser.id
        }, { where: { orderId: createdOrder.orderID } });
    });

    afterAll(async () => {
        if (createdOrder) {
            await Delivery.destroy({ where: { orderId: createdOrder.orderID }, force: true });
            await ShopOrder.destroy({ where: { orderId: createdOrder.orderID }, force: true });
        }
        if (createdShop) await Shop.destroy({ where: { id: createdShop.id }, force: true });
        if (createdPO) await PoultryOrder.destroy({ where: { id: createdPO.id }, force: true });
        if (createdVehicle) await Vehicle.destroy({ where: { id: createdVehicle.id }, force: true });
        if (createdUser) await User.destroy({ where: { id: createdUser.id }, force: true });
        if (createdFarm) await PoultryFarm.destroy({ where: { id: createdFarm.id }, force: true });
        await sequelize.close();
    });

    it('should generate summary with delivered orders correctly', async () => {
        // Record delivery
        await request(app).post('/api/deliveries').send({
            orderId: createdOrder.orderID,
            henDeliveries: [{ breed: 'Hens', quantity: 5, totalWeightKg: 9.5 }],
            status: 'Delivered'
        });

        const res = await request(app).get('/api/deliveries/summary');
        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);

        const summary = res.body.data;
        const targetDate = new Date().toISOString().slice(0, 10);
        const day = summary.find(d => d.date === targetDate);
        expect(day).toBeDefined();
    });
});
