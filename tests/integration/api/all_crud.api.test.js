/**
 * Complete CRUD Integration Tests
 * Performs full Create, Read, Update, Delete cycle for all APIs
 */

const request = require('supertest');
const app = require('../../../app');
const {
    User,
    Vehicle,
    PoultryFarm,
    HenType,
    Shop,
    ShopOrder,
    PoultryOrder,
    Delivery,
    DeliveryLineItem
} = require('../../../models');

describe('Full CRUD Integration Tests', () => {

    /**
     * Users API CRUD
     */
    describe('Users API', () => {
        it('should perform full CRUD operations for Users', async () => {
            // 1. CREATE
            const userData = {
                username: 'crud_user',
                firstName: 'CRUD',
                lastName: 'Test',
                email: 'crud_test@example.com',
                phone: '1234567890',
                role: 'admin',
                password: 'password123'
            };

            const createRes = await request(app).post('/api/users').send(userData);
            expect(createRes.status).toBe(201);
            const userId = createRes.body.data.id;

            // 2. READ (ALL)
            const getAllRes = await request(app).get('/api/users');
            expect(getAllRes.status).toBe(200);
            expect(getAllRes.body.data.some(u => u.id === userId)).toBe(true);

            // 3. READ (ONE)
            const getOneRes = await request(app).get(`/api/users/${userId}`);
            expect(getOneRes.status).toBe(200);
            expect(getOneRes.body.data.username).toBe(userData.username);

            // 4. UPDATE
            const updatedData = { firstName: 'Updated' };
            const updateRes = await request(app).put(`/api/users/${userId}`).send(updatedData);
            expect(updateRes.status).toBe(200);
            expect(updateRes.body.data.firstName).toBe('Updated');

            // 5. DELETE
            const deleteRes = await request(app).delete(`/api/users/${userId}`);
            expect(deleteRes.status).toBe(200);

            // Verify deletion
            const verifyRes = await request(app).get(`/api/users/${userId}`);
            expect(verifyRes.status).toBe(404);
        });
    });

    /**
     * Vehicles API CRUD
     */
    describe('Vehicles API', () => {
        it('should perform full CRUD operations for Vehicles', async () => {
            // 1. CREATE
            const vehicleData = {
                registrationNumber: 'CRUD-999',
                vehicleType: 'truck',
                make: 'TATA',
                model: '407',
                henCapacity: 500
            };

            const createRes = await request(app).post('/api/vehicles').send(vehicleData);
            expect(createRes.status).toBe(201);
            const vehicleId = createRes.body.data.id;

            // 2. READ (ALL)
            const getAllRes = await request(app).get('/api/vehicles');
            expect(getAllRes.status).toBe(200);
            expect(getAllRes.body.data.some(v => v.id === vehicleId)).toBe(true);

            // 3. READ (ONE)
            const getOneRes = await request(app).get(`/api/vehicles/${vehicleId}`);
            expect(getOneRes.status).toBe(200);
            expect(getOneRes.body.data.registrationNumber).toBe(vehicleData.registrationNumber);

            // 4. UPDATE
            const updatedData = { henCapacity: 600 };
            const updateRes = await request(app).put(`/api/vehicles/${vehicleId}`).send(updatedData);
            expect(updateRes.status).toBe(200);
            expect(updateRes.body.data.henCapacity).toBe(600);

            // 5. DELETE
            const deleteRes = await request(app).delete(`/api/vehicles/${vehicleId}`);
            expect(deleteRes.status).toBe(200);

            // Verify deletion
            const verifyRes = await request(app).get(`/api/vehicles/${vehicleId}`);
            expect(verifyRes.status).toBe(404);
        });
    });

    /**
     * Poultry Farms API CRUD
     */
    describe('Poultry Farms API', () => {
        it('should perform full CRUD operations for Poultry Farms', async () => {
            // 1. CREATE
            const farmData = {
                code: 'PF001',
                name: 'CRUD Farm',
                owner: 'Tester',
                location: 'Rural Area 1'
            };

            const createRes = await request(app).post('/api/poultry-farms').send(farmData);
            expect(createRes.status).toBe(201);
            const farmId = createRes.body.data.id;

            // 2. READ (ALL)
            const getAllRes = await request(app).get('/api/poultry-farms');
            expect(getAllRes.status).toBe(200);
            expect(getAllRes.body.data.some(f => f.id === farmId)).toBe(true);

            // 3. READ (ONE)
            const getOneRes = await request(app).get(`/api/poultry-farms/${farmId}`);
            expect(getOneRes.status).toBe(200);
            expect(getOneRes.body.data.code).toBe(farmData.code);

            // 4. UPDATE
            const updatedData = { location: 'Updated Location' };
            const updateRes = await request(app).put(`/api/poultry-farms/${farmId}`).send(updatedData);
            expect(updateRes.status).toBe(200);
            expect(updateRes.body.data.location).toBe('Updated Location');

            // 5. DELETE
            const deleteRes = await request(app).delete(`/api/poultry-farms/${farmId}`);
            expect(deleteRes.status).toBe(200);

            const verifyRes = await request(app).get(`/api/poultry-farms/${farmId}`);
            expect(verifyRes.status).toBe(404);
        });
    });

    /**
     * Hen Types API CRUD
     */
    describe('Hen Types API', () => {
        it('should perform full CRUD operations for Hen Types', async () => {
            // 1. CREATE
            const henTypeData = {
                code: 'CRUD_CODE',
                name: 'CRUD Specie',
                description: 'Testing purposes'
            };

            const createRes = await request(app).post('/api/hen-types').send(henTypeData);
            expect(createRes.status).toBe(201);
            const typeId = createRes.body.data.id;

            // 2. READ (ALL)
            const getAllRes = await request(app).get('/api/hen-types');
            expect(getAllRes.status).toBe(200);
            expect(getAllRes.body.data.some(t => t.id === typeId && t.name === henTypeData.name)).toBe(true);

            // 3. READ (ONE)
            const getOneRes = await request(app).get(`/api/hen-types/${typeId}`);
            expect(getOneRes.status).toBe(200);
            expect(getOneRes.body.data.name).toBe(henTypeData.name);

            // 4. UPDATE
            const updatedData = { description: 'Updated Desc' };
            const updateRes = await request(app).put(`/api/hen-types/${typeId}`).send(updatedData);
            expect(updateRes.status).toBe(200);
            expect(updateRes.body.data.description).toBe('Updated Desc');

            // 5. DELETE
            const deleteRes = await request(app).delete(`/api/hen-types/${typeId}`);
            expect(deleteRes.status).toBe(200);
        });
    });

    /**
     * Shops API CRUD
     */
    describe('Shops API', () => {
        it('should perform full CRUD operations for Shops', async () => {
            // 1. CREATE
            const shopData = {
                code: 'S001',
                name: 'CRUD Shop',
                owner: 'Shopkeeper',
                location: 'Town Center'
            };

            const createRes = await request(app).post('/api/shops').send(shopData);
            expect(createRes.status).toBe(201);
            const shopId = createRes.body.data.id;

            // 2. READ (ALL)
            const getAllRes = await request(app).get('/api/shops');
            expect(getAllRes.status).toBe(200);

            // 3. READ (ONE)
            const getOneRes = await request(app).get(`/api/shops/${shopId}`);
            expect(getOneRes.status).toBe(200);

            // 4. UPDATE
            const updatedData = { location: 'New Street' };
            const updateRes = await request(app).put(`/api/shops/${shopId}`).send(updatedData);
            expect(updateRes.status).toBe(200);
            expect(updateRes.body.data.location).toBe('New Street');

            // 5. DELETE
            const deleteRes = await request(app).delete(`/api/shops/${shopId}`);
            expect(deleteRes.status).toBe(200);
        });
    });

    /**
     * Shop Orders API CRUD
     */
    describe('Shop Orders API', () => {
        it('should perform full CRUD operations for Shop Orders', async () => {
            // Setup dependency
            const shop = await Shop.create({ code: 'SO-1', name: 'Order Shop', location: 'Area X' });

            // 1. CREATE
            const orderData = {
                shopId: shop.id,
                shopCode: shop.code,
                shopName: shop.name,
                henQuantity: 100,
                plannedWeight: 150.0
            };

            const createRes = await request(app).post('/api/orders').send(orderData);
            expect(createRes.status).toBe(201);
            const orderId = createRes.body.data.orderID;

            // 2. READ (ALL)
            const getAllRes = await request(app).get('/api/orders');
            expect(getAllRes.status).toBe(200);

            // 3. READ (ONE)
            const getOneRes = await request(app).get(`/api/orders/${orderId}`);
            expect(getOneRes.status).toBe(200);

            // 4. UPDATE
            const updatedData = { henQuantity: 120 };
            const updateRes = await request(app).put(`/api/orders/${orderId}`).send(updatedData);
            expect(updateRes.status).toBe(200);
            expect(updateRes.body.data.henQuantity).toBe(120);

            // 5. DELETE
            const deleteRes = await request(app).delete(`/api/orders/${orderId}`);
            expect(deleteRes.status).toBe(200);
        });
    });

    /**
     * Poultry Orders API CRUD
     */
    describe('Poultry Orders API', () => {
        it('should perform full CRUD operations for Poultry Orders', async () => {
            // Setup dependency
            const farm = await PoultryFarm.create({ code: 'FA-1', name: 'Farm 1', location: 'X' });

            // 1. CREATE
            const orderData = {
                poultryFarmId: farm.id,
                birds: 100,
                totalWeight: 150.0,
                tentativePrice: 10.0,
                billingPrice: 12.0
            };

            const createRes = await request(app).post('/api/poultry-orders').send(orderData);
            expect(createRes.status).toBe(201);
            const orderId = createRes.body.data.id;

            // 2. READ (ALL)
            const getAllRes = await request(app).get('/api/poultry-orders');
            expect(getAllRes.status).toBe(200);

            // 3. READ (ONE)
            const getOneRes = await request(app).get(`/api/poultry-orders/${orderId}`);
            expect(getOneRes.status).toBe(200);

            // 4. UPDATE
            const updatedData = { birds: 110 };
            const updateRes = await request(app).put(`/api/poultry-orders/${orderId}`).send(updatedData);
            expect(updateRes.status).toBe(200);
            expect(updateRes.body.data.birds).toBe(110);

            // 5. DELETE
            const deleteRes = await request(app).delete(`/api/poultry-orders/${orderId}`);
            expect(deleteRes.status).toBe(200);
        });
    });

    /**
     * Deliveries API CRUD
     */
    describe('Deliveries API', () => {
        it('should perform full CRUD operations for Deliveries', async () => {
            // Setup dependencies
            const vehicle = await Vehicle.create({ registrationNumber: 'DEL-1', vehicleType: 'van', henCapacity: 1000 });
            const driver = await User.create({ username: 'd1', firstName: 'Driver', lastName: '1', email: 'd1@e.com', role: 'driver', password: 'password123', phone: '123' });
            const shop = await Shop.create({ code: 'SH-2', name: 'Shop 2' });
            const order = await ShopOrder.create({ orderCode: 'O-2', shopCode: shop.code, shopName: shop.name, henQuantity: 50, plannedWeight: 75.0 });

            // 1. CREATE
            const deliveryData = {
                vehicleId: vehicle.id,
                driverId: driver.id,
                shopOrderIds: [order.orderId]
            };

            const createRes = await request(app).post('/api/deliveries').send(deliveryData);
            expect(createRes.status).toBe(201);
            const deliveryId = createRes.body.data.id;

            // 2. READ (ALL)
            const getAllRes = await request(app).get('/api/deliveries');
            expect(getAllRes.status).toBe(200);

            // 3. READ (ONE)
            const getOneRes = await request(app).get(`/api/deliveries/${deliveryId}`);
            expect(getOneRes.status).toBe(200);

            // 4. UPDATE
            const updatedData = { status: 'Planned' }; // Delivery has specific status logic, keeping it simple
            const updateRes = await request(app).put(`/api/deliveries/${deliveryId}`).send(updatedData);
            expect(updateRes.status).toBe(200);

            // 5. DELETE
            const deleteRes = await request(app).delete(`/api/deliveries/${deliveryId}`);
            expect(deleteRes.status).toBe(200);
        });
    });

});
