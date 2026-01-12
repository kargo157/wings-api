'use strict';

const { v4: uuidv4 } = require('uuid');

/**
 * Seeder: Demo Shop Orders
 * Creates demo shop order data with deliveries
 */

module.exports = {
    async up(queryInterface, Sequelize) {
        const now = new Date();
        const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        const twoDaysAgo = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000);
        const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);

        // Get the shop IDs (assuming they were created with auto-increment starting at 1)
        const deliveryIds = {
            del1: '11111111-1111-1111-1111-111111111111',
            del2: '22222222-2222-2222-2222-222222222222',
            del3: '33333333-3333-3333-3333-333333333333'
        };

        await queryInterface.bulkInsert('shop_orders', [
            {
                orderId: '44444444-4444-4444-4444-444444444444',
                orderCode: 'ORD-2025-0001',
                shopName: 'Fresh Chicken Center',
                shopCode: 'SH001',
                status: 'Delivered',
                orderDate: twoDaysAgo,
                scheduledDeliveryDate: twoDaysAgo,
                assignedVehicleId: 'VH001',
                shopId: 1,
                deliveryId: deliveryIds.del1,
                createdAt: twoDaysAgo,
                updatedAt: twoDaysAgo,
                deletedAt: null
            },
            {
                orderId: '55555555-5555-5555-5555-555555555555',
                orderCode: 'ORD-2025-0002',
                shopName: 'Poultry Paradise',
                shopCode: 'SH002',
                status: 'Delivered',
                orderDate: yesterday,
                scheduledDeliveryDate: yesterday,
                assignedVehicleId: 'VH002',
                shopId: 2,
                deliveryId: deliveryIds.del2,
                createdAt: yesterday,
                updatedAt: yesterday,
                deletedAt: null
            },
            {
                orderId: '66666666-6666-6666-6666-666666666666',
                orderCode: 'ORD-2025-0003',
                shopName: 'City Chicken Shop',
                shopCode: 'SH003',
                status: 'Delivered',
                orderDate: now,
                scheduledDeliveryDate: now,
                assignedVehicleId: 'VH003',
                shopId: 3,
                deliveryId: deliveryIds.del3,
                createdAt: now,
                updatedAt: now,
                deletedAt: null
            },
            {
                orderId: '77777777-7777-7777-7777-777777777777',
                orderCode: 'ORD-2025-0004',
                shopName: 'Meat & Poultry Mart',
                shopCode: 'SH004',
                status: 'In Transit',
                orderDate: now,
                scheduledDeliveryDate: tomorrow,
                assignedVehicleId: 'VH004',
                shopId: 4,
                deliveryId: null,
                createdAt: now,
                updatedAt: now,
                deletedAt: null
            },
            {
                orderId: '88888888-8888-8888-8888-888888888888',
                orderCode: 'ORD-2025-0005',
                shopName: 'Fresh Chicken Center',
                shopCode: 'SH001',
                status: 'Pending',
                orderDate: now,
                scheduledDeliveryDate: tomorrow,
                assignedVehicleId: null,
                shopId: 1,
                deliveryId: null,
                createdAt: now,
                updatedAt: now,
                deletedAt: null
            }
        ], {});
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
