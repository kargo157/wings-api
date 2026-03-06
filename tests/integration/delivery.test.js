const request = require('supertest');
const app = require('../../app');
const { sequelize, Delivery, ShopOrder, Shop } = require('../../models');

describe('Delivery API Endpoints', () => {
    let createdShop, createdOrder;
    let createdDeliveryId;

    beforeAll(async () => {
        // Cleanup
        await Delivery.destroy({ where: { status: 'Completed' }, force: true });
        await ShopOrder.destroy({ where: { shopCode: 'DEL-SHOP' }, force: true });
        await Shop.destroy({ where: { code: 'DEL-SHOP' }, force: true });

        // Setup relations
        createdShop = await Shop.create({ code: 'DEL-SHOP', name: 'Delivery Shop' });
        const oRes = await request(app).post('/api/orders').send({
            shopCode: createdShop.code,
            shopName: createdShop.name,
            orderDetails: [{ item: 'Hens', quantity: 20 }]
        });
        createdOrder = oRes.body.data;
    });

    afterAll(async () => {
        if (createdDeliveryId) await Delivery.destroy({ where: { id: createdDeliveryId }, force: true });
        if (createdOrder) await ShopOrder.destroy({ where: { orderId: createdOrder.orderID }, force: true });
        if (createdShop) await Shop.destroy({ where: { id: createdShop.id }, force: true });
        await sequelize.close();
    });

    describe('POST /api/deliveries (Create)', () => {
        it('should successfully create a new delivery record', async () => {
            const data = {
                orderId: createdOrder.orderID,
                henDeliveries: [{ breed: 'Breed1', count: 10, weight: 20 }],
                deliveryDate: new Date().toISOString(),
                status: 'Completed'
            };
            const res = await request(app).post('/api/deliveries').send(data);

            if (res.status !== 201) console.error('DEL POST fail:', JSON.stringify(res.body, null, 2));
            expect(res.status).toBe(201);
            expect(res.body.success).toBe(true);

            createdDeliveryId = res.body.data.id;

            // Verify ShopOrder status update
            const dbOrder = await ShopOrder.findByPk(createdOrder.orderID);
            expect(dbOrder.status).toBe('Delivered');
        });

        it('should perform an idempotent update if POSTed again with same orderId', async () => {
            const data = {
                orderId: createdOrder.orderID,
                status: 'Modified'
            };
            const res = await request(app).post('/api/deliveries').send(data);
            expect(res.status).toBe(201);
            expect(res.body.data.id).toBe(createdDeliveryId);
            expect(res.body.data.status).toBe('Modified');
        });

        it('should fail if orderId is missing', async () => {
            const res = await request(app).post('/api/deliveries').send({ status: 'Failed' });
            expect(res.status).toBe(400);
        });
    });

    describe('GET /api/deliveries', () => {
        it('should fetch all deliveries', async () => {
            const res = await request(app).get('/api/deliveries');
            expect(res.status).toBe(200);
            expect(Array.isArray(res.body.data)).toBe(true);
        });

        it('should fetch delivery by ID', async () => {
            if (!createdDeliveryId) return true;
            const res = await request(app).get(`/api/deliveries/${createdDeliveryId}`);
            expect(res.status).toBe(200);
            expect(res.body.data.id).toBe(createdDeliveryId);
        });

        it('should return 404 for non-existing delivery', async () => {
            const res = await request(app).get('/api/deliveries/00000000-0000-0000-0000-000000000000');
            expect(res.status).toBe(404);
        });
    });

    describe('PUT /api/deliveries/:id (Update)', () => {
        it('should successfully update a delivery record', async () => {
            if (!createdDeliveryId) return true;
            const res = await request(app).put(`/api/deliveries/${createdDeliveryId}`).send({ status: 'Delivered' });
            expect(res.status).toBe(200);
            expect(res.body.data.status).toBe('Delivered');
        });
    });

    describe('DELETE /api/deliveries/:id (Delete)', () => {
        it('should delete a delivery record', async () => {
            if (!createdDeliveryId) return true;
            const res = await request(app).delete(`/api/deliveries/${createdDeliveryId}`);
            expect(res.status).toBe(200);

            const dbRecord = await Delivery.findByPk(createdDeliveryId);
            expect(dbRecord).toBeNull();
        });
    });
});
