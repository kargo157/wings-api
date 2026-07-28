'use strict';

/**
 * Records what each poultry order actually contributed to a shop order.
 *
 * A shop order's `amount` is the sum of its per-hen-type lines. When the order
 * draws from several poultry orders — one per hen type — no single purchase may
 * claim the whole amount, or every purchase double counts the others' revenue.
 *
 * priceCalculations already computes those lines while billing; these columns
 * store the split so revenue, weight and bird counts can be aggregated per
 * poultry order with a plain SUM.
 */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.addColumn('shop_order_poultry_orders', 'amount', {
            type: Sequelize.DECIMAL(10, 2),
            allowNull: true,
        });
    },

    async down(queryInterface) {
        await queryInterface.removeColumn('shop_order_poultry_orders', 'amount');
    },
};
