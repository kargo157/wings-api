const request = require('supertest');
const app = require('../../app');
const { sequelize, Shop, ShopOrder } = require('../../models');

describe('Shop API Endpoints', () => {
    let createdShopId;
    const testShop = {
        code: 'TEST-SHOP-01',
        name: 'Integration Test Shop',
        owner: 'Test Owner',
        phoneNumber: '0000000000',
        location: 'Test Location',
        discountPrice: 2.50,
        status: 'Active'
    };

    beforeAll(async () => {
        await Shop.destroy({ where: { code: testShop.code }, force: true });
    });

    afterAll(async () => {
        if (createdShopId) {
            await Shop.destroy({ where: { id: createdShopId }, force: true });
        }
        await sequelize.close();
    });

    describe('POST /api/shops (Create)', () => {
        it('should successfully create a new shop with valid fields', async () => {
            const res = await request(app).post('/api/shops').send(testShop);
            expect(res.status).toBe(201);
            expect(res.body.success).toBe(true);
            expect(res.body.data.code).toBe(testShop.code);
            createdShopId = res.body.data.id;
        });

        it('should fail to create a shop with duplicate code (triggers UniqueConstraintError)', async () => {
            const res = await request(app).post('/api/shops').send(testShop);
            expect(res.status).toBe(409); // Error handler handles UniqueConstraintError as 409
            expect(res.body.success).toBe(false);
            expect(res.body.error).toBe('Duplicate Entry');
        });

        it('should handle concurrent requests for different shops', async () => {
            const shop2 = { ...testShop, code: 'S-CONCUR-2' };
            const shop3 = { ...testShop, code: 'S-CONCUR-3' };

            const [res1, res2] = await Promise.all([
                request(app).post('/api/shops').send(shop2),
                request(app).post('/api/shops').send(shop3)
            ]);

            expect(res1.status).toBe(201);
            expect(res2.status).toBe(201);

            await Shop.destroy({ where: { code: ['S-CONCUR-2', 'S-CONCUR-3'] }, force: true });
        });
    });

    describe('GET /api/shops (Read)', () => {
        it('should fetch all shops', async () => {
            const res = await request(app).get('/api/shops');
            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(Array.isArray(res.body.data)).toBe(true);
            expect(res.body.data.length).toBeGreaterThan(0);
        });

        it('should fetch shop by ID', async () => {
            const res = await request(app).get(`/api/shops/${createdShopId}`);
            expect(res.status).toBe(200);
            expect(res.body.data.id).toBe(createdShopId);
        });

        it('should return 404 for non-existing shop', async () => {
            const res = await request(app).get('/api/shops/999999');
            expect(res.status).toBe(404);
        });
    });

    describe('PUT /api/shops/:id (Update)', () => {
        it('should successfully update existing shop and trigger amount sync if discount changes', async () => {
            // Create a dummy order for this shop to hit the sync logic
            await ShopOrder.create({
                shopId: createdShopId,
                shopCode: testShop.code,
                shopName: testShop.name,
                orderCode: 'SYNC-TEST',
                amount: 0
            });

            const updateData = { owner: 'Updated Owner', discountPrice: 3.00 };
            const res = await request(app).put(`/api/shops/${createdShopId}`).send(updateData);
            expect(res.status).toBe(200);
            expect(res.body.data.discountPrice).toBe(3.00);

            await ShopOrder.destroy({ where: { orderCode: 'SYNC-TEST' }, force: true });
        });

        it('should return 404 when updating non-existing shop', async () => {
            const res = await request(app).put('/api/shops/999999').send({ name: 'Fail' });
            expect(res.status).toBe(404);
        });
    });

    describe('DELETE /api/shops/:id (Delete)', () => {
        it('should soft-delete shop successfully', async () => {
            const res = await request(app).delete(`/api/shops/${createdShopId}`);
            expect(res.status).toBe(200);
            expect(res.body.message).toBe('Shop deleted successfully');

            const dbRecord = await Shop.findByPk(createdShopId);
            expect(dbRecord).toBeNull();
        });

        it('should return 404 for non-existing shop delete', async () => {
            const res = await request(app).delete('/api/shops/999999');
            expect(res.status).toBe(404);
        });
    });
});
