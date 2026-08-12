'use strict';

/**
 * Driver settlements — handovers of route cash. Transactional data like
 * collections, so it is cleared rather than seeded: a settlement without the
 * collection it settles is incoherent (the Driver Settlement report would show
 * cash handed over against nothing collected, i.e. a negative cash in hand).
 *
 * @type {import('sequelize-cli').Migration}
 */
module.exports = {
  async up(queryInterface) {
    // Clear existing data but don't seed new data
    await queryInterface.bulkDelete('driver_settlements', null, {});
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('driver_settlements', null, {});
  }
};
