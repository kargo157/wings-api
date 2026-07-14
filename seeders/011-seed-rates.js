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
    const { rates } = buildTimeline();
    await queryInterface.bulkDelete('rate_details', null, {});
    await queryInterface.bulkDelete('rates', null, {});
    await queryInterface.bulkInsert('rates', rates);
    await queryInterface.sequelize.query(
      `SELECT setval('rates_id_seq', (SELECT COALESCE(MAX(id), 0) FROM rates));`
    );
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('rates', null, {});
  }
};
