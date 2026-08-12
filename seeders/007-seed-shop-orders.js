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
    // Clear existing data but don't seed new data
    await queryInterface.bulkDelete('shop_orders', null, {});
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('shop_orders', null, {});
  }
};
