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
    const { poultryOrders } = buildTimeline();
    await queryInterface.bulkDelete('poultry_orders', null, {});
    await queryInterface.bulkInsert('poultry_orders', poultryOrders);
    await queryInterface.sequelize.query(
      `SELECT setval('poultry_orders_id_seq', (SELECT COALESCE(MAX(id), 0) FROM poultry_orders));`
    );
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('poultry_orders', null, {});
  }
};
