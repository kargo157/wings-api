'use strict';

/**
 * Daily rates — transactional, so cleared rather than seeded. A rate is
 * published each morning through the app; shop bills price from it. Clears
 * rate_details first, since those hang off a rate.
 *
 * @type {import('sequelize-cli').Migration}
 */
module.exports = {
  async up(queryInterface) {
    // Clear existing data but don't seed new data
    await queryInterface.bulkDelete('rate_details', null, {});
    await queryInterface.bulkDelete('rates', null, {});
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('rates', null, {});
  }
};
