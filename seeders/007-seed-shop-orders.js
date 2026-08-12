'use strict';

/**
 * Shop orders — transactional, so cleared rather than seeded. Orders are
 * entered through the app, which prices them via utils/priceCalculations.js.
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
