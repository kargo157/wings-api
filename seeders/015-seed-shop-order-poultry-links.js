'use strict';

/**
 * Links seeded shop orders to the poultry orders that supplied them.
 *
 * Seeders 006/007 write the scalar shop_orders.poultryOrderCode; this derives
 * the shop_order_poultry_orders rows from it so a freshly seeded database looks
 * exactly like one built by the app, where every link is an explicit row.
 *
 * Each seeded shop order draws from a single truck, so each gets one primary
 * link — the same shape the migration backfill produces.
 *
 * @type {import('sequelize-cli').Migration}
 */
module.exports = {
    async up(queryInterface) {
        await queryInterface.bulkDelete('shop_order_poultry_orders', null, {});

        await queryInterface.sequelize.query(`
            INSERT INTO shop_order_poultry_orders
                ("shopOrderId", "poultryOrderId", "poultryOrderCode", "henTypeId", "isPrimary", "createdAt", "updatedAt")
            SELECT so."orderId", po."id", po."poultryOrderCode", po."henTypeId", true, NOW(), NOW()
            FROM shop_orders so
            JOIN poultry_orders po ON po."poultryOrderCode" = so."poultryOrderCode"
            WHERE so."poultryOrderCode" IS NOT NULL
              AND so."deletedAt" IS NULL
            ON CONFLICT DO NOTHING
        `);
    },

    async down(queryInterface) {
        await queryInterface.bulkDelete('shop_order_poultry_orders', null, {});
    },
};
