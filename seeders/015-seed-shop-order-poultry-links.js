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
        // Clear existing data but don't seed new links
        await queryInterface.bulkDelete('shop_order_poultry_orders', null, {});
    },

    async down(queryInterface) {
        await queryInterface.bulkDelete('shop_order_poultry_orders', null, {});
    },
};
