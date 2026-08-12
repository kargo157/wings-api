'use strict';

/**
 * Delivery expenses — transactional, so cleared rather than seeded. Trip
 * expenses are logged through the app against a real trip.
 *
 * @type {import('sequelize-cli').Migration}
 */
module.exports = {
  async up(queryInterface) {
    // Clear existing data but don't seed new data
    await queryInterface.bulkDelete('delivery_expenses', null, {});
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('delivery_expenses', null, {});
  }
};
