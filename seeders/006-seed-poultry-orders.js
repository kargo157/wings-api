'use strict';

/**
 * Poultry orders — transactional, so cleared rather than seeded. Purchases are
 * entered through the app.
 *
 * @type {import('sequelize-cli').Migration}
 */
module.exports = {
  async up(queryInterface) {
    // Clear existing data but don't seed new data
    await queryInterface.bulkDelete('poultry_orders', null, {});
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('poultry_orders', null, {});
  }
};
