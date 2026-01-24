'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        // Get a delivery
        const deliveries = await queryInterface.sequelize.query(
            "SELECT id FROM deliveries LIMIT 1",
            { type: queryInterface.sequelize.QueryTypes.SELECT }
        );
        // Get a shop order
        const shopOrders = await queryInterface.sequelize.query(
            "SELECT \"orderId\" FROM shop_orders LIMIT 1",
            { type: queryInterface.sequelize.QueryTypes.SELECT }
        );

        if (!deliveries.length || !shopOrders.length) return;

        const deliveryId = deliveries[0].id;
        const shopOrderId = shopOrders[0].orderId;
        const now = new Date();

        const lineItems = [
            {
                deliveryId: deliveryId,
                shopOrderId: shopOrderId,
                stopSequence: 1,
                plannedHenCount: 50,
                plannedWeight: 75.0,
                status: 'Pending',
                createdAt: now,
                updatedAt: now
            }
        ];

        // Simple check - assuming unique constraint isn't on just these two, but let's check by existence
        const existing = await queryInterface.sequelize.query(
            `SELECT id FROM delivery_line_items WHERE "deliveryId" = '${deliveryId}' AND "shopOrderId" = '${shopOrderId}'`,
            { type: queryInterface.sequelize.QueryTypes.SELECT }
        );

        if (existing.length === 0) {
            await queryInterface.bulkInsert('delivery_line_items', lineItems, {});
        }
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete('delivery_line_items', null, {});
    }
};
