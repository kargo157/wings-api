'use strict';

/**
 * Rate details — the per-hen-type prices hanging off a rate. Transactional, so
 * cleared rather than seeded; they are entered with their rate through the app,
 * keyed by the hen type's configured rate names (HenType.rates).
 *
 * @type {import('sequelize-cli').Migration}
 */
module.exports = {
  async up(queryInterface) {
    // Clear existing data but don't seed new data
    await queryInterface.bulkDelete('rate_details', null, {});
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('rate_details', null, {});
  }
};
