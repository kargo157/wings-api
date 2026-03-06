const request = require('supertest');
const app = require('../../app');
const { sequelize, PoultryOrder, PoultryFarm, Vehicle, User, ShopOrder, Shop } = require('../../models');

describe('Delivery Route API Endpoints', () => {
    let createdFarm, createdVehicle, createdUser;
    let createdPoultryOrder;
    let createdShop, createdOrder;

    beforeAll(async () => {
        // Cleanup
        await ShopOrder.destroy({ where: { shopCode: 'RT-SHOP-1' }, force: true });
        await Shop.destroy({ where: { code: 'RT-SHOP-1' }, force: true });
        await PoultryOrder.destroy({ where: { poultryFarmId: { [sequelize.Sequelize.Op.gt]: 0 } }, force: true });
        await PoultryFarm.destroy({ where: { code: 'RT-FARM-1' }, force: true });
        await Vehicle.destroy({ where: { registrationNumber: 'RT-VEH-1' }, force: true });
        await User.destroy({ where: { username: 'rt-driver' }, force: true });

        // Setup relations
        createdFarm = await PoultryFarm.create({ code: 'RT-FARM-1', name: 'Route Farm' });
        createdVehicle = await Vehicle.create({ registrationNumber: 'RT-VEH-1', vehicleType: 'pickup', henCapacity: 1000 });
        createdUser = await User.create({
            username: 'rt-driver',
            firstName: 'Route',
            lastName: 'Driver',
            email: 'rtdriver@ex.com',
            phone: '222',
            role: 'driver'
        });

        const poData = {
            date: new Date().toISOString(),
            poultryFarmId: createdFarm.id,
            poultryFarmName: createdFarm.name,
            vehicleId: createdVehicle.id,
            driverId: createdUser.id,
            birds: 100,
            totalWeight: 200,
            tentativePrice: 150,
            billingPrice: 145,
            status: 'Loaded'
        };
        const poRes = await request(app).post('/api/poultry-orders').send(poData);
        createdPoultryOrder = poRes.body.data;

        createdShop = await Shop.create({ code: 'RT-SHOP-1', name: 'Route Shop' });
        const oRes = await request(app).post('/api/orders').send({
            shopCode: createdShop.code,
            shopName: createdShop.name,
            orderDetails: [{ item: 'Hens', quantity: 5 }]
        });
        createdOrder = oRes.body.data;
    });

    afterAll(async () => {
        if (createdOrder) await ShopOrder.destroy({ where: { orderId: createdOrder.orderID }, force: true });
        if (createdShop) await Shop.destroy({ where: { id: createdShop.id }, force: true });
        if (createdPoultryOrder) await PoultryOrder.destroy({ where: { id: createdPoultryOrder.id }, force: true });
        if (createdFarm) await PoultryFarm.destroy({ where: { id: createdFarm.id }, force: true });
        if (createdVehicle) await Vehicle.destroy({ where: { id: createdVehicle.id }, force: true });
        if (createdUser) await User.destroy({ where: { id: createdUser.id }, force: true });
        await sequelize.close();
    });

    describe('GET /api/delivery-routes', () => {
        it('should fetch all delivery routes', async () => {
            const res = await request(app).get('/api/delivery-routes');
            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
        });

        it('should fetch available orders', async () => {
            const res = await request(app).get('/api/delivery-routes/available-orders');
            expect(res.status).toBe(200);
            expect(res.body.data.length).toBeGreaterThanOrEqual(1);
        });
    });

    describe('POST /api/delivery-routes (Assign Orders)', () => {
        it('should assign a shop order to a poultry order route', async () => {
            const res = await request(app).post('/api/delivery-routes').send({
                poultryOrderCode: createdPoultryOrder.poultryOrderCode,
                orderIds: [createdOrder.orderID]
            });
            expect(res.status).toBe(200);
        });

        it('should fail if poultryOrderCode is missing', async () => {
            const res = await request(app).post('/api/delivery-routes').send({ orderIds: [] });
            expect(res.status).toBe(400);
            expect(res.body.message).toMatch(/Poultry Order Code is required/i);
        });

        it('should fail if orderIds is empty or invalid', async () => {
            const res = await request(app).post('/api/delivery-routes').send({ poultryOrderCode: 'PO-1', orderIds: [] });
            expect(res.status).toBe(400);
        });

        it('should fail if poultry order does not exist', async () => {
            const res = await request(app).post('/api/delivery-routes').send({
                poultryOrderCode: 'NON-EXIST',
                orderIds: [createdOrder.orderID]
            });
            expect(res.status).toBe(404);
        });

        it('should fail if some order IDs are invalid', async () => {
            const res = await request(app).post('/api/delivery-routes').send({
                poultryOrderCode: createdPoultryOrder.poultryOrderCode,
                orderIds: ['00000000-0000-0000-0000-000000000000']
            });
            expect(res.status).toBe(400);
        });
    });

    describe('GET /api/delivery-routes/:id', () => {
        it('should fetch specific route details', async () => {
            const res = await request(app).get(`/api/delivery-routes/${createdPoultryOrder.id}`);
            expect(res.status).toBe(200);
        });

        it('should return 404 for non-existing route', async () => {
            const res = await request(app).get('/api/delivery-routes/999999');
            expect(res.status).toBe(404);
        });
    });

    describe('PUT /api/delivery-routes/:id (Update)', () => {
        it('should return 404 for non-existing route update', async () => {
            const res = await request(app).put('/api/delivery-routes/999999').send({ vehicleId: 1 });
            expect(res.status).toBe(404);
        });

        it('should successfully update route vehicle/driver', async () => {
            const res = await request(app).put(`/api/delivery-routes/${createdPoultryOrder.id}`).send({
                vehicleId: createdVehicle.id,
                driverId: createdUser.id
            });
            expect(res.status).toBe(200);
        });
    });

    describe('DELETE /api/delivery-routes/order/:orderId', () => {
        it('should remove an order from a route', async () => {
            const res = await request(app).delete(`/api/delivery-routes/order/${createdOrder.orderID}`);
            expect(res.status).toBe(200);
        });

        it('should return 404 for non-existing order removal', async () => {
            const res = await request(app).delete('/api/delivery-routes/order/00000000-0000-0000-0000-000000000000');
            expect(res.status).toBe(404);
        });
    });
});
