'use strict';

/**
 * Deliveries — transactional, so cleared rather than seeded. A delivery only
 * exists against a shop order, which is itself no longer seeded.
 *
 * @type {import('sequelize-cli').Migration}
 */
module.exports = {
  async up(queryInterface) {
    // Clear existing data but don't seed new data
    await queryInterface.bulkDelete('deliveries', null, {});
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('deliveries', null, {});
  }
};
