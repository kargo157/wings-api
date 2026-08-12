'use strict';

const { buildTimeline } = require('./lib/demoTimeline');

/**
 * Daily rates — one per trading day of the demo timeline (last 5 days,
 * including today), published each morning before the trucks roll out.
 * Shop bills are priced from these rates, never from the poultry order.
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
