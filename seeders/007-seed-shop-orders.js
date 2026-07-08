'use strict';

const { buildTimeline } = require('./lib/demoTimeline');

/**
 * Shop orders — generated for the last 5 days by seeders/lib/demoTimeline.js.
 * Every order references the poultry order (truck) that carried it; amounts
 * follow (billingPrice − shop.discountPrice) × weightKg, the same formula as
 * utils/priceCalculations.js.
 *
 * @type {import('sequelize-cli').Migration}
 */
module.exports = {
  async up(queryInterface) {
    const { shopOrders } = buildTimeline();
    await queryInterface.bulkDelete('shop_orders', null, {});
    await queryInterface.bulkInsert('shop_orders', shopOrders);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('shop_orders', null, {});
  }
};
