'use strict';

const { buildTimeline } = require('./lib/demoTimeline');

/**
 * Poultry orders — generated for the last 5 days (including today) by
 * seeders/lib/demoTimeline.js. Two farm purchases per day; today's second
 * truck is still In Transit.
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
