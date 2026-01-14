'use strict';

/**
 * Seeder: Demo Shop Order Details
 * Creates demo order detail line items
 */

module.exports = {
    async up(queryInterface, Sequelize) {
        const now = new Date();

        await queryInterface.bulkInsert('shop_order_details', [
            // Order 1 details
            {
                orderId: '44444444-4444-4444-4444-444444444444',
                henType: 'Broiler',
                birdCount: 100,
                weightKg: 180.0,
                createdAt: now,
                updatedAt: now
            },
            {
                orderId: '44444444-4444-4444-4444-444444444444',
                henType: 'Layer',
                birdCount: 50,
                weightKg: 75.0,
                createdAt: now,
                updatedAt: now
            },
            // Order 2 details
            {
                orderId: '55555555-5555-5555-5555-555555555555',
                henType: 'Country',
                birdCount: 75,
                weightKg: 112.5,
                createdAt: now,
                updatedAt: now
            },
            // Order 3 details
            {
                orderId: '66666666-6666-6666-6666-666666666666',
                henType: 'Broiler',
                birdCount: 200,
                weightKg: 360.0,
                createdAt: now,
                updatedAt: now
            },
            // Order 4 details
            {
                orderId: '77777777-7777-7777-7777-777777777777',
                henType: 'Broiler',
                birdCount: 150,
                weightKg: 270.0,
                createdAt: now,
                updatedAt: now
            },
            {
                orderId: '77777777-7777-7777-7777-777777777777',
                henType: 'Country',
                birdCount: 50,
                weightKg: 75.0,
                createdAt: now,
                updatedAt: now
            },
            // Order 5 details
            {
                orderId: '88888888-8888-8888-8888-888888888888',
                henType: 'Kadaknath',
                birdCount: 30,
                weightKg: 45.0,
                createdAt: now,
                updatedAt: now
            }
        ], {});
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete('shop_order_details', {
            orderId: {
                [Sequelize.Op.in]: [
                    '44444444-4444-4444-4444-444444444444',
                    '55555555-5555-5555-5555-555555555555',
                    '66666666-6666-6666-6666-666666666666',
                    '77777777-7777-7777-7777-777777777777',
                    '88888888-8888-8888-8888-888888888888'
                ]
            }
        }, {});
    }
};
