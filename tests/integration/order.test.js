const request = require('supertest');
const app = require('../../app');
const { sequelize, ShopOrder, Shop } = require('../../models');

describe('Order API Endpoints', () => {
    let createdOrderId;
    const testShop = {
        code: 'TEST-ORD-SHOP-01',
        name: 'Order Test Shop',
        status: 'Active'
    };

    const testOrder = {
        shopCode: testShop.code,
        shopName: testShop.name,
        orderDetails: [{ item: 'Golden Hen', quantity: 10 }]
    };

    beforeAll(async () => {
        await ShopOrder.destroy({ where: { shopCode: testShop.code }, force: true });
        await Shop.destroy({ where: { code: testShop.code }, force: true });
        await Shop.create(testShop);
    });

    afterAll(async () => {
        await ShopOrder.destroy({ where: { shopCode: testShop.code }, force: true });
        await Shop.destroy({ where: { code: testShop.code }, force: true });
        await sequelize.close();
    });

    describe('POST /api/orders (Create)', () => {
        it('should successfully create a new order', async () => {
            const res = await request(app).post('/api/orders').send(testOrder);
            expect(res.status).toBe(201);
            expect(res.body.success).toBe(true);
            expect(res.body.data.shopCode).toBe(testShop.code);
            createdOrderId = res.body.data.orderID;
        });

        it('should fail if shopCode is missing', async () => {
            const res = await request(app).post('/api/orders').send({ shopName: 'Fail' });
            expect(res.status).toBe(400);
            expect(res.body.message).toBe('shopCode is required');
        });

        it('should fail if shopName is missing', async () => {
            const res = await request(app).post('/api/orders').send({ shopCode: 'Fail' });
            expect(res.status).toBe(400);
            expect(res.body.message).toBe('shopName is required');
        });
    });

    describe('GET /api/orders (Read)', () => {
        it('should fetch all orders', async () => {
            const res = await request(app).get('/api/orders');
            expect(res.status).toBe(200);
            expect(Array.isArray(res.body.data)).toBe(true);
        });

        it('should fetch order by ID', async () => {
            const res = await request(app).get(`/api/orders/${createdOrderId}`);
            expect(res.status).toBe(200);
            expect(res.body.data.orderID).toBe(createdOrderId);
        });

        it('should return 404 for non-existing order ID', async () => {
            const res = await request(app).get(`/api/orders/00000000-0000-0000-0000-000000000000`);
            expect(res.status).toBe(404);
        });
    });

    describe('PUT /api/orders/:id (Update)', () => {
        it('should successfully update order status', async () => {
            const res = await request(app).put(`/api/orders/${createdOrderId}`).send({ status: 'Delivered' });
            expect(res.status).toBe(200);
            expect(res.body.data.status).toBe('Delivered');
        });
    });

    describe('DELETE /api/orders/:id (Delete)', () => {
        it('should successfully soft-delete order', async () => {
            const res = await request(app).delete(`/api/orders/${createdOrderId}`);
            expect(res.status).toBe(200);

            const dbRecord = await ShopOrder.findByPk(createdOrderId);
            expect(dbRecord).toBeNull();
        });

        it('should return 404 for non-existing order delete', async () => {
            const res = await request(app).delete(`/api/orders/00000000-0000-0000-0000-000000000000`);
            expect(res.status).toBe(404);
        });
    });
});
