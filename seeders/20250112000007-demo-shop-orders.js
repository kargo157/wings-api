'use strict';

const { v4: uuidv4 } = require('uuid');

/**
 * Seeder: Demo Shop Orders
 * Creates demo shop order data with deliveries
 */

module.exports = {
    async up(queryInterface, Sequelize) {
        return queryInterface.sequelize.transaction(async (transaction) => {
            const now = new Date();
            const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
            const twoDaysAgo = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000);
            const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);

            // Check if orders already exist
            const existingOrders = await queryInterface.sequelize.query(
                `SELECT "orderCode" FROM shop_orders WHERE "orderCode" IN ('ORD-2025-0001', 'ORD-2025-0002', 'ORD-2025-0003', 'ORD-2025-0004', 'ORD-2025-0005')`,
                {
                    type: queryInterface.sequelize.QueryTypes.SELECT,
                    transaction
                }
            );

            if (existingOrders.length > 0) {
                console.log('Demo orders already exist. Skipping...');
                return;
            }

            // Fetch Shops
            const shops = await queryInterface.sequelize.query(
                `SELECT id, code, name FROM shops`,
                {
                    type: queryInterface.sequelize.QueryTypes.SELECT,
                    transaction
                }
            );

            if (!shops || shops.length === 0) {
                console.error('No shops found. Please seed shops first.');
                return;
            }

            const shopMap = shops.reduce((acc, shop) => {
                acc[shop.code] = shop;
                return acc;
            }, {});

            // Fetch Deliveries (ordered by date to match our seed logic)
            const deliveries = await queryInterface.sequelize.query(
                `SELECT id, "deliveryDate" FROM deliveries ORDER BY "deliveryDate" ASC`,
                {
                    type: queryInterface.sequelize.QueryTypes.SELECT,
                    transaction
                }
            );

            // We expect at least 3 deliveries
            if (deliveries.length < 3) {
                console.warn('Not enough deliveries found. Some orders will differ from plan.');
            }


            // Fetch Vehicles
            const vehicles = await queryInterface.sequelize.query(
                `SELECT id, "registrationNumber" FROM vehicles`,
                {
                    type: queryInterface.sequelize.QueryTypes.SELECT,
                    transaction
                }
            );

            const vehicleMap = vehicles.reduce((acc, vehicle) => {
                acc[vehicle.registrationNumber] = vehicle.id;
                return acc;
            }, {});

            const vehicle1 = vehicleMap['TN-01-AB-1234'] || null;
            const vehicle2 = vehicleMap['TN-02-CD-5678'] || null;
            const vehicle3 = vehicleMap['TN-03-EF-9012'] || null;
            const vehicle4 = vehicleMap['TN-04-GH-3456'] || null;
            const vehicle5 = vehicleMap['TN-05-IJ-7890'] || null;

            const delivery1 = deliveries[0] ? deliveries[0].id : null;
            const delivery2 = deliveries[1] ? deliveries[1].id : null;
            const delivery3 = deliveries[2] ? deliveries[2].id : null;

            await queryInterface.bulkInsert('shop_orders', [
                {
                    orderId: uuidv4(),
                    orderCode: 'ORD-2025-0001',
                    shopName: shopMap['SH001']?.name || 'Fresh Chicken Center',
                    shopCode: 'SH001',
                    status: 'Delivered',
                    orderDate: twoDaysAgo,
                    scheduledDeliveryDate: twoDaysAgo,
                    assignedVehicleId: vehicle1,
                    poultryOrderCode: 'PF001-200126-1',
                    shopId: shopMap['SH001']?.id || null,
                    deliveryId: delivery1,
                    orderDetails: JSON.stringify([
                        { henType: 'Broiler', birdCount: 100, weightKg: 180.0 },
                        { henType: 'Layer', birdCount: 50, weightKg: 75.0 }
                    ]),
                    createdAt: twoDaysAgo,
                    updatedAt: twoDaysAgo,
                    deletedAt: null
                },
                {
                    orderId: uuidv4(),
                    orderCode: 'ORD-2025-0002',
                    shopName: shopMap['SH002']?.name || 'Poultry Paradise',
                    shopCode: 'SH002',
                    status: 'Delivered',
                    orderDate: yesterday,
                    scheduledDeliveryDate: yesterday,
                    assignedVehicleId: vehicle2,
                    poultryOrderCode: 'PF002-210126-1',
                    shopId: shopMap['SH002']?.id || null,
                    deliveryId: delivery2,
                    orderDetails: JSON.stringify([
                        { henType: 'Country', birdCount: 75, weightKg: 112.5 }
                    ]),
                    createdAt: yesterday,
                    updatedAt: yesterday,
                    deletedAt: null
                },
                {
                    orderId: uuidv4(),
                    orderCode: 'ORD-2025-0003',
                    shopName: shopMap['SH003']?.name || 'City Chicken Shop',
                    shopCode: 'SH003',
                    status: 'Delivered',
                    orderDate: now,
                    scheduledDeliveryDate: now,
                    assignedVehicleId: vehicle3,
                    poultryOrderCode: 'PF003-220126-1',
                    shopId: shopMap['SH003']?.id || null,
                    deliveryId: delivery3,
                    orderDetails: JSON.stringify([
                        { henType: 'Broiler', birdCount: 200, weightKg: 360.0 }
                    ]),
                    createdAt: now,
                    updatedAt: now,
                    deletedAt: null
                },
                {
                    orderId: uuidv4(),
                    orderCode: 'ORD-2025-0004',
                    shopName: shopMap['SH004']?.name || 'Meat & Poultry Mart',
                    shopCode: 'SH004',
                    status: 'Out For Delivery', // Will be corrected
                    orderDate: now,
                    scheduledDeliveryDate: tomorrow,
                    assignedVehicleId: vehicle4,
                    poultryOrderCode: 'PF004-230126-1',
                    shopId: shopMap['SH004']?.id || null,
                    deliveryId: null,
                    orderDetails: JSON.stringify([
                        { henType: 'Broiler', birdCount: 150, weightKg: 270.0 },
                        { henType: 'Country', birdCount: 50, weightKg: 75.0 }
                    ]),
                    createdAt: now,
                    updatedAt: now,
                    deletedAt: null
                },
                {
                    orderId: uuidv4(),
                    orderCode: 'ORD-2025-0005',
                    shopName: shopMap['SH001']?.name || 'Fresh Chicken Center',
                    shopCode: 'SH001',
                    status: 'Ordered',
                    orderDate: now,
                    scheduledDeliveryDate: tomorrow,
                    assignedVehicleId: null,
                    poultryOrderCode: null,
                    shopId: shopMap['SH001']?.id || null,
                    deliveryId: null,
                    orderDetails: JSON.stringify([
                        { henType: 'Kadaknath', birdCount: 30, weightKg: 45.0 }
                    ]),
                    createdAt: now,
                    updatedAt: now,
                    deletedAt: null
                }
            ].map(order => {
                if (order.status === 'Out For Delivery') order.status = 'Out For Delivery';
                return order;
            }), { transaction });
        });
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete('shop_orders', {
            orderCode: {
                [Sequelize.Op.in]: [
                    'ORD-2025-0001',
                    'ORD-2025-0002',
                    'ORD-2025-0003',
                    'ORD-2025-0004',
                    'ORD-2025-0005'
                ]
            }
        }, {});
    }
};
