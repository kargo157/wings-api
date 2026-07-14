'use strict';

const { buildTimeline } = require('./lib/demoTimeline');

/**
 * Rate details per hen type for each timeline day, keyed by the hen type's
 * configured rate names (HenType.rates):
 *   Broiler (henTypeId:1) → vencob, CTBTA, CPWA, Tentative Price, Billing Price
 *   Sussex  (henTypeId:2) → Tentative Price, Billing Price
 *   Layer   (henTypeId:3) → Tentative Price, Billing Price
 *   Country (henTypeId:4) → Tentative Price, Billing Price
 *
 * Broiler's CTBTA is what the timeline shops bill at (their chosen rate).
 *
 * @type {import('sequelize-cli').Migration}
 */
module.exports = {
  async up(queryInterface) {
    const { rateDetails } = buildTimeline();
    await queryInterface.bulkDelete('rate_details', null, {});
    await queryInterface.bulkInsert('rate_details', rateDetails);
    await queryInterface.sequelize.query(
      `SELECT setval('rate_details_id_seq', (SELECT COALESCE(MAX(id), 0) FROM rate_details));`
    );
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('rate_details', null, {});
  }
};
