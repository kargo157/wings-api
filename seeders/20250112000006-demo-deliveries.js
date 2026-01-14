'use strict';

const { v4: uuidv4 } = require('uuid');

/**
 * Seeder: Demo Deliveries
 * Creates demo delivery records
 */

module.exports = {
    async up(queryInterface, Sequelize) {
        const now = new Date();
        const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        const twoDaysAgo = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000);

        // Generate fixed UUIDs for reference in shop_orders seeder
        const deliveryIds = {
            del1: '11111111-1111-1111-1111-111111111111',
            del2: '22222222-2222-2222-2222-222222222222',
            del3: '33333333-3333-3333-3333-333333333333'
        };

        await queryInterface.bulkInsert('deliveries', [
            {
                id: deliveryIds.del1,
                henDeliveries: JSON.stringify([
                    { henType: 'Broiler', birdCount: 100, weightKg: 180 },
                    { henType: 'Layer', birdCount: 50, weightKg: 75 }
                ]),
                amountReceived: 25000.00,
                paymentMethod: 'Cash',
                deliveryDate: twoDaysAgo,
                status: 'Completed',
                createdAt: twoDaysAgo,
                updatedAt: twoDaysAgo
            },
            {
                id: deliveryIds.del2,
                henDeliveries: JSON.stringify([
                    { henType: 'Country', birdCount: 75, weightKg: 112.5 }
                ]),
                amountReceived: 18000.00,
                paymentMethod: 'UPI',
                deliveryDate: yesterday,
                status: 'Completed',
                createdAt: yesterday,
                updatedAt: yesterday
            },
            {
                id: deliveryIds.del3,
                henDeliveries: JSON.stringify([
                    { henType: 'Broiler', birdCount: 200, weightKg: 360 }
                ]),
                amountReceived: 45000.00,
                paymentMethod: 'Bank Transfer',
                deliveryDate: now,
                status: 'Completed',
                createdAt: now,
                updatedAt: now
            }
        ], {});
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete('deliveries', {
            id: {
                [Sequelize.Op.in]: [
                    '11111111-1111-1111-1111-111111111111',
                    '22222222-2222-2222-2222-222222222222',
                    '33333333-3333-3333-3333-333333333333'
                ]
            }
        }, {});
    }
};
