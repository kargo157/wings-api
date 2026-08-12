'use strict';

/**
 * Collections — transactional, so cleared rather than seeded. A collection is
 * only ever valid against a delivered order, so seeding one without its order
 * would put the aging and settlement reports into an impossible state.
 *
 * @type {import('sequelize-cli').Migration}
 */
module.exports = {
  async up(queryInterface) {
    // Clear existing data but don't seed new data
    await queryInterface.bulkDelete('collections', null, {});
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('collections', null, {});
  }
};
