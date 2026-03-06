const request = require('supertest');
const app = require('../../app');
const { sequelize, Shop, ShopOrder, PoultryOrder, PoultryFarm, Vehicle, User, Collection, DeliveryExpense, Delivery, HenType } = require('../../models');
const ApiError = require('../../utils/ApiError');
const { Op } = require('sequelize');

describe('Final Ultimate Coverage Suite', () => {
    let prefix, createdShop, createdUser, createdVehicle, createdFarm, createdPO, createdOrder, createdExpense;

    beforeAll(async () => {
        prefix = `ULTI${Date.now()}`;
        createdFarm = await PoultryFarm.create({ code: `${prefix}F`, name: 'Ultimate Farm' });
        createdShop = await Shop.create({ code: `${prefix}S`, name: 'Ultimate Shop', phoneNumber: '1234567890', discountPrice: 2.00 });
        createdVehicle = await Vehicle.create({ registrationNumber: `${prefix}V`, vehicleType: 'pickup', henCapacity: 1000 });
        createdUser = await User.create({
            username: `${prefix}U`, firstName: 'Ultimate', lastName: 'User',
            email: `${prefix}@ex.com`, phone: '1234567890', role: 'admin'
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
            vehicleId: createdVehicle.id,
            driverId: createdUser.id,
            status: 'Delivered'
        });

        // Creating as Delivered to keep PO status as Completed
        const oRes = await request(app).post('/api/orders').send({
            shopCode: createdShop.code,
            shopName: createdShop.name,
            amount: 100,
            status: 'Delivered',
            poultryOrderCode: createdPO.poultryOrderCode
        });
        createdOrder = oRes.body.data;
    });

    afterAll(async () => {
        try {
            await DeliveryExpense.destroy({ where: { poultryOrderId: [createdPO?.id || 0] }, force: true });
            await Collection.destroy({ where: { shopId: createdShop?.id || 0 }, force: true });
            if (createdOrder) await Delivery.destroy({ where: { orderId: createdOrder.orderID }, force: true });
            await ShopOrder.destroy({ where: { shopCode: { [Op.like]: `${prefix}%` } }, force: true });
            if (createdShop) await Shop.destroy({ where: { id: createdShop.id }, force: true });
            await PoultryOrder.destroy({ where: { poultryOrderCode: { [Op.like]: `${prefix}%` } }, force: true });
            if (createdVehicle) await Vehicle.destroy({ where: { registrationNumber: { [Op.like]: `${prefix}%` } }, force: true });
            if (createdUser) await User.destroy({ where: { username: { [Op.like]: `${prefix}%` } }, force: true });
            if (createdFarm) await PoultryFarm.destroy({ where: { code: { [Op.like]: `${prefix}%` } }, force: true });
        } catch (e) {
            console.error('Cleanup error:', e);
        }
        await sequelize.close();
    });

    describe('Model & Error Gaps', () => {
        it('should handle virtual fullName setter error', () => {
            const user = User.build({ firstName: 'A', lastName: 'B' });
            expect(() => { user.fullName = 'C D'; }).toThrow('Do not try to set the `fullName` value!');
        });

        it('should handle ApiError stack trace', () => {
            const err = new ApiError(400, 'Test Error', true, 'STACK');
            expect(err.stack).toBeDefined();
        });
    });

    describe('Poultry Stats Controller', () => {
        it('should fetch poultry stats and hit fallback revenue logic', async () => {
            const res = await request(app).get('/api/poultry-stats');
            expect(res.status).toBe(200);
        });
    });

    describe('Delivery Expense Controller', () => {
        it('should handle delivery expense lifecycle', async () => {
            // Force PO status to Delivered just in case
            await PoultryOrder.update({ status: 'Delivered' }, { where: { id: createdPO.id } });

            const eRes = await request(app).post('/api/delivery-expenses').send({
                poultryOrderId: createdPO.id,
                startKm: 100,
                endKm: 150,
                tiffin: 10
            });
            expect(eRes.status).toBe(201);
            createdExpense = eRes.body.data;

            const gRes = await request(app).get(`/api/delivery-expenses/${createdExpense.id}`);
            expect(gRes.status).toBe(200);

            const uFail = await request(app).put(`/api/delivery-expenses/${createdExpense.id}`).send({ lunch: -5 });
            expect(uFail.status).toBe(400);

            const uRes = await request(app).put(`/api/delivery-expenses/${createdExpense.id}`).send({ tiffin: 20 });
            expect(uRes.status).toBe(200);
        });
    });

    describe('Collection Controller Gaps', () => {
        it('should fetch shop and vehicle collection list', async () => {
            await Collection.create({ shopId: createdShop.id, amountCollected: 50, vehicleId: createdVehicle.id, source: 'Vehicle', status: 'Collected' });
            expect((await request(app).get('/api/collections/by-shop')).status).toBe(200);
            expect((await request(app).get('/api/collections/by-vehicle')).status).toBe(200);
        });

        it('should handle collection search and filters', async () => {
            const res = await request(app).get('/api/collections?search=Ultimate&status=Collected');
            expect(res.status).toBe(200);
        });
    });

    describe('Delivery Route Controller', () => {
        it('should manage delivery routes', async () => {
            expect((await request(app).get('/api/delivery-routes/available-orders')).status).toBe(200);

            // Assign
            const assign = await request(app).post('/api/delivery-routes').send({
                poultryOrderCode: createdPO.poultryOrderCode,
                orderIds: [createdOrder.orderID]
            });
            expect(assign.status).toBe(200);

            expect((await request(app).get('/api/delivery-routes/by-vehicle')).status).toBe(200);

            // Update route
            const update = await request(app).put(`/api/delivery-routes/${createdPO.id}`).send({
                vehicleId: createdVehicle.id,
                orderIds: [createdOrder.orderID]
            });
            expect(update.status).toBe(200);

            // Order not found for removal
            expect((await request(app).delete('/api/delivery-routes/order/00000000-0000-0000-0000-000000000000')).status).toBe(404);

            // Delete route
            expect((await request(app).delete(`/api/delivery-routes/${createdPO.id}`)).status).toBe(200);
        });
    });

    describe('Shop Controller Gaps', () => {
        it('should sync order amounts on discountPrice change', async () => {
            const res = await request(app).put(`/api/shops/${createdShop.id}`).send({ discountPrice: 5.00 });
            expect(res.status).toBe(200);
        });

        it('should fail on missing shop for delete/update', async () => {
            expect((await request(app).put('/api/shops/999999').send({ name: 'X' })).status).toBe(404);
            expect((await request(app).delete('/api/shops/999999')).status).toBe(404);
        });
    });

    describe('Order Controller Gaps', () => {
        it('should handle complex updates and delivery data', async () => {
            const dRes = await request(app).post('/api/orders').send({
                shopCode: createdShop.code,
                shopName: createdShop.name,
                poultryOrderCode: createdPO.poultryOrderCode,
                deliveryData: { status: 'Delivered' }
            });
            const ord = dRes.body.data;
            expect(ord).toBeDefined();

            // Get delivery data
            expect((await request(app).get(`/api/orders/${ord.orderID}/delivery`)).status).toBe(200);
            expect((await request(app).get('/api/orders/00000000-0000-0000-0000-000000000000/delivery')).status).toBe(404);

            // PO code change and update existing delivery
            const poCode2 = `${prefix}PO2`;
            const po2 = await PoultryOrder.create({
                poultryOrderCode: poCode2, poultryFarmId: createdFarm.id, poultryFarmName: 'F',
                birds: 1, totalWeight: 1, tentativePrice: 1, billingPrice: 1, vehicleId: createdVehicle.id
            });
            const uPO = await request(app).put(`/api/orders/${ord.orderID}`).send({
                poultryOrderCode: poCode2,
                deliveryData: { status: 'Out For Delivery' }
            });
            expect(uPO.status).toBe(200);

            // Delete order
            await request(app).delete(`/api/orders/${ord.orderID}`);
            await PoultryOrder.destroy({ where: { id: po2.id }, force: true });
        });
    });

    describe('Poultry Order Controller Gaps', () => {
        it('should handle poultry order lifecycle and updates', async () => {
            const po3 = await PoultryOrder.create({
                poultryOrderCode: `${prefix}PO3`, poultryFarmId: createdFarm.id, poultryFarmName: 'F',
                birds: 10, totalWeight: 10, tentativePrice: 10, billingPrice: 10,
                vehicleId: createdVehicle.id, driverId: createdUser.id
            });

            // Get by ID with sales (auto-generating orderId)
            await ShopOrder.create({
                orderCode: `${prefix}ORD3`, shopId: createdShop.id, shopCode: createdShop.code,
                shopName: createdShop.name, poultryOrderCode: po3.poultryOrderCode, amount: 500,
                status: 'Delivered'
            });

            const resG = await request(app).get(`/api/poultry-orders/${po3.id}`);
            expect(resG.status).toBe(200);
            expect(resG.body.data.billingAmount).toBeDefined();

            // Update poultry, vehicle, driver
            const farm2 = await PoultryFarm.create({ code: `${prefix}F2`, name: 'F2' });
            const veh2 = await Vehicle.create({ registrationNumber: `${prefix}V2`, vehicleType: 'pickup' });
            const resU = await request(app).put(`/api/poultry-orders/${po3.id}`).send({
                poultryFarmId: farm2.id,
                vehicleId: veh2.id,
                billingPrice: 15.00
            });
            expect(resU.status).toBe(200);

            await PoultryOrder.destroy({ where: { id: po3.id }, force: true });
            await PoultryFarm.destroy({ where: { id: farm2.id }, force: true });
            await Vehicle.destroy({ where: { id: veh2.id }, force: true });
        });
    });

    describe('Error Handler Gaps', () => {
        it('should fail on invalid poultryOrderCode in createOrder', async () => {
            const res = await request(app).post('/api/orders').send({
                shopCode: createdShop.code,
                shopName: createdShop.name,
                poultryOrderCode: 'INVALID_PO_CODE'
            });
            expect(res.status).toBe(400);
        });

        it('should handle unique constraint error', async () => {
            await Shop.create({ code: 'DUP', name: 'Original', phoneNumber: '1' });
            const res = await request(app).post('/api/shops').send({ code: 'DUP', name: 'Duplicate', phoneNumber: '2' });
            expect(res.status).toBe(409);
            await Shop.destroy({ where: { code: 'DUP' }, force: true });
        });
    });
});
