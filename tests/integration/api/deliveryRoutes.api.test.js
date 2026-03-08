/**
 * Delivery Routes API Integration Tests
 * End-to-end tests for grouped delivery route management
 */

const request = require('supertest');
const app = require('../../../app');
const { PoultryOrder, ShopOrder, PoultryFarm } = require('../../../models');

describe('Delivery Routes API - Integration Tests', () => {
    const apiPath = '/api/delivery-routes';
    let testPoultryOrder;
    let testShopOrder;
    let testFarm;

    beforeEach(async () => {
        try {
            // Setup a test vehicle
            const { Vehicle } = require('../../../models');
            const testVehicle = await Vehicle.create({
                registrationNumber: `TN-${Date.now() + Math.random().toString(36).substring(2, 7).toString().slice(-4)}`,
                vehicleType: 'truck',
                model: 'Route Test Truck'
            });

            // Setup a test farm
            testFarm = await PoultryFarm.create({
                code: `TF-${Date.now() + Math.random().toString(36).substring(2, 7)}`,
                name: 'Test Farm Route',
                status: 'Active'
            });

            // Setup a test poultry order
            testPoultryOrder = await PoultryOrder.create({
                poultryOrderCode: `PR-${Date.now() + Math.random().toString(36).substring(2, 7)}`,
                poultryFarmId: testFarm.id,
                poultryFarmName: testFarm.name,
                vehicleId: testVehicle.id,
                totalWeight: 2000,
                birds: 800,
                tentativePrice: 100,
                billingPrice: 110,
                status: 'Loaded'
            });

            // Setup a test shop order (Available)
            testShopOrder = await ShopOrder.create({
                orderCode: `OC-${Date.now() + Math.random().toString(36).substring(2, 7)}`,
                shopName: 'Test Shop Route',
                shopCode: `TSR-${Date.now() + Math.random().toString(36).substring(2, 7)}`,
                orderDate: new Date(),
                status: 'Ordered'
            });
        } catch (error) {
            console.error('SETUP ERROR:', error);
            require('fs').writeFileSync('setup_error.log', error.stack || error.message);
            throw error;
        }
    });


    describe('GET /api/delivery-routes - List all routes', () => {
        it('should return all delivery routes grouped by poultry order [POSITIVE]', async () => {
            const response = await request(app).get(apiPath);

            expect(response.status).toBe(200);
            expect(response.body.success).toBe(true);
            expect(Array.isArray(response.body.data)).toBe(true);

            const route = response.body.data.find(r => r.poultryOrderCode === testPoultryOrder.poultryOrderCode);
            expect(route).toBeDefined();
            expect(route).toHaveProperty('assignedOrders');
        });
    });

    describe('GET /api/delivery-routes/available-orders - Available Shops', () => {
        it('should return shop orders not assigned to any route [POSITIVE]', async () => {
            const response = await request(app).get(`${apiPath}/available-orders`);

            expect(response.status).toBe(200);
            expect(response.body.success).toBe(true);
            const found = response.body.data.find(o => o.orderId === testShopOrder.orderId);
            expect(found).toBeDefined();
        });
    });

    describe('POST /api/delivery-routes/assign - Routing assignment', () => {
        it('should assign shop orders to a poultry order route [POSITIVE]', async () => {
            const response = await request(app)
                .post(`${apiPath}`)
                .send({
                    poultryOrderCode: testPoultryOrder.poultryOrderCode,
                    orderIds: [testShopOrder.orderId]
                });

            expect(response.status).toBe(200);
            expect(response.body.success).toBe(true);

            // Verify ShopOrder was updated
            const updatedOrder = await ShopOrder.findByPk(testShopOrder.orderId);
            expect(updatedOrder.poultryOrderCode).toBe(testPoultryOrder.poultryOrderCode);
            expect(updatedOrder.status).toBe('Out For Delivery');
        });

        it('should fail if poultry order code is missing [NEGATIVE]', async () => {
            const response = await request(app)
                .post(`${apiPath}`)
                .send({
                    orderIds: [testShopOrder.orderId]
                });

            expect(response.status).toBe(400);
        });
    });

    describe('GET /api/delivery-routes/:id - Route manifest', () => {
        it('should return full route details with assigned orders [POSITIVE]', async () => {
            const response = await request(app).get(`${apiPath}/${testPoultryOrder.id}`);

            expect(response.status).toBe(200);
            expect(response.body.success).toBe(true);
            expect(response.body.data.poultryOrderCode).toBe(testPoultryOrder.poultryOrderCode);
            expect(Array.isArray(response.body.data.assignedOrders)).toBe(true);
        });

        it('should return 404 for missing route [NEGATIVE]', async () => {
            const response = await request(app).get(`${apiPath}/99999`);
            expect(response.status).toBe(404);
        });
    });

    describe('DELETE /api/delivery-routes/order/:orderId - Unassign order', () => {
        it('should remove a shop order from a route [POSITIVE]', async () => {
            const response = await request(app).delete(`${apiPath}/order/${testShopOrder.orderId}`);

            expect(response.status).toBe(200);
            expect(response.body.success).toBe(true);

            // Verify ShopOrder was unassigned
            const unassignedOrder = await ShopOrder.findByPk(testShopOrder.orderId);
            expect(unassignedOrder.poultryOrderCode).toBeNull();
            expect(unassignedOrder.status).toBe('Ordered');
        });
    });
});
