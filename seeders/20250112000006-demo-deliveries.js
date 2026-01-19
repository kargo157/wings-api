'use strict';

const { v4: uuidv4 } = require('uuid');

/**
 * Seeder: Demo Deliveries
 * Creates demo delivery records
 */

module.exports = {
    async up(queryInterface, Sequelize) {
        return queryInterface.sequelize.transaction(async (transaction) => {
            const now = new Date();
            const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
            const twoDaysAgo = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000);

            // Check if deliveries already exist to avoid duplicates
            const existingDeliveries = await queryInterface.sequelize.query(
                `SELECT id FROM deliveries WHERE "paymentMethod" IN ('Cash', 'UPI', 'Bank Transfer') AND status = 'completed'`,
                {
                    type: queryInterface.sequelize.QueryTypes.SELECT,
                    transaction
                }
            );

            if (existingDeliveries.length > 0) {
                console.log('Demo deliveries already exist. Skipping...');
                return;
            }

            await queryInterface.bulkInsert('deliveries', [
                {
                    id: uuidv4(),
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
                    id: uuidv4(),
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
                    id: uuidv4(),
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
            ], { transaction });
        });
    },

    async down(queryInterface, Sequelize) {
        // Delete deliveries based on distinct attributes used in seed
        await queryInterface.bulkDelete('deliveries', {
            paymentMethod: {
                [Sequelize.Op.in]: ['Cash', 'UPI', 'Bank Transfer']
            },
            amountReceived: {
                [Sequelize.Op.in]: [25000.00, 18000.00, 45000.00]
            }
        }, {});
    }
};
