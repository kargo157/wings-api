const request = require('supertest');
const app = require('../../app');
const { sequelize, Collection, ShopOrder, Shop, Vehicle, User } = require('../../models');

describe('Collection API Endpoints', () => {
    let createdShop, createdOrder, createdUser, createdVehicle;
    let createdCollectionId;

    beforeAll(async () => {
        // Cleanup
        await Collection.destroy({ where: { amountCollected: { [sequelize.Sequelize.Op.gt]: 0 } }, force: true });
        await ShopOrder.destroy({ where: { shopCode: 'COLL-SHOP' }, force: true });
        await Shop.destroy({ where: { code: 'COLL-SHOP' }, force: true });
        await Vehicle.destroy({ where: { registrationNumber: 'COLL-VEH' }, force: true });
        await User.destroy({ where: { username: 'coll-admin' }, force: true });

        // Setup relations
        createdShop = await Shop.create({ code: 'COLL-SHOP', name: 'Collection Shop' });
        createdVehicle = await Vehicle.create({ registrationNumber: 'COLL-VEH', vehicleType: 'pickup', henCapacity: 1000 });
        createdUser = await User.create({
            username: 'coll-admin',
            firstName: 'Coll',
            lastName: 'Admin',
            email: 'colladmin@ex.com',
            phone: '333',
            role: 'admin'
        });

        const oRes = await request(app).post('/api/orders').send({
            shopCode: createdShop.code,
            shopName: createdShop.name,
            orderDetails: [{ item: 'Hens', quantity: 10 }]
        });
        createdOrder = oRes.body.data;
    });

    afterAll(async () => {
        if (createdOrder) await ShopOrder.destroy({ where: { orderId: createdOrder.orderID }, force: true });
        if (createdShop) await Shop.destroy({ where: { id: createdShop.id }, force: true });
        if (createdVehicle) await Vehicle.destroy({ where: { id: createdVehicle.id }, force: true });
        if (createdUser) await User.destroy({ where: { id: createdUser.id }, force: true });
        await sequelize.close();
    });

    describe('POST /api/collections (Create)', () => {
        it('should successfully create a new collection record (Vehicle source for mutability in tests)', async () => {
            const data = {
                shopId: createdShop.id,
                orderId: createdOrder.orderID,
                amountCollected: 100.50,
                paymentMode: 'Cash',
                source: 'Vehicle', // Must be Vehicle to allow update/cancel in subsequent tests if needed
                collectedById: createdUser.id,
                vehicleId: createdVehicle.id,
                notes: 'Test collection'
            };
            const res = await request(app).post('/api/collections').send(data);
            expect(res.status).toBe(201);
            expect(res.body.success).toBe(true);
            expect(Number(res.body.data.collection.amountCollected)).toBe(data.amountCollected);

            createdCollectionId = res.body.data.collection.id;
        });

        it('should fail if shopId is missing', async () => {
            const res = await request(app).post('/api/collections').send({ amountCollected: 50 });
            expect(res.status).toBe(400);
        });
    });

    describe('GET /api/collections', () => {
        it('should fetch all collections summary by shop', async () => {
            const res = await request(app).get('/api/collections');
            expect(res.status).toBe(200);
            expect(Array.isArray(res.body.data)).toBe(true);
        });
    });

    describe('PUT /api/collections/:id (Update)', () => {
        it('should successfully update a collection record', async () => {
            if (!createdCollectionId) return true;
            const res = await request(app).put(`/api/collections/${createdCollectionId}`).send({ amountCollected: 150 });
            expect(res.status).toBe(200);
            expect(Number(res.body.data.amountCollected)).toBe(150);
        });
    });

    describe('DELETE /api/collections/:id (Cancel)', () => {
        it('should cancel a collection record (soft delete)', async () => {
            if (!createdCollectionId) return true;
            const res = await request(app).delete(`/api/collections/${createdCollectionId}`);
            expect(res.status).toBe(200);

            const dbRecord = await Collection.findByPk(createdCollectionId);
            expect(dbRecord.status).toBe('Cancelled');
        });
    });
});
