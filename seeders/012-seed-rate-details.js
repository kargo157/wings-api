'use strict';

// Rate values are keyed by each hen type's configured rate names (HenType.rates):
//   Broiler (henTypeId:1) → vencob, CTBTA, CPWA, Tentative Price, Billing Price
//   Sussex  (henTypeId:2) → Tentative Price, Billing Price
//   Layer   (henTypeId:3) → Tentative Price, Billing Price
//   Country (henTypeId:4) → Tentative Price, Billing Price

const detail = (id, rateId, henTypeId, values, ts) => ({
  id,
  rateId,
  henTypeId,
  values: JSON.stringify(values),
  createdAt: ts,
  updatedAt: ts,
});

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('rate_details', null, {});
    await queryInterface.bulkInsert('rate_details', [
      // Rate 1 - 2026-05-08
      detail(1, 1, 1, { 'vencob': 120.50, 'CTBTA': 95.25, 'CPWA': 110.75, 'Tentative Price': 120.50, 'Billing Price': 118.00 }, '2026-05-08T10:00:00.000Z'),
      detail(2, 1, 2, { 'Tentative Price': 105.00, 'Billing Price': 103.50 }, '2026-05-08T10:00:00.000Z'),
      detail(3, 1, 3, { 'Tentative Price': 95.25, 'Billing Price': 94.00 }, '2026-05-08T10:00:00.000Z'),
      detail(4, 1, 4, { 'Tentative Price': 110.75, 'Billing Price': 109.25 }, '2026-05-08T10:00:00.000Z'),
      // Rate 2 - 2026-05-09
      detail(5, 2, 1, { 'vencob': 125.00, 'CTBTA': 98.50, 'CPWA': 115.00, 'Tentative Price': 125.00, 'Billing Price': 122.50 }, '2026-05-09T10:00:00.000Z'),
      detail(6, 2, 2, { 'Tentative Price': 107.25, 'Billing Price': 105.75 }, '2026-05-09T10:00:00.000Z'),
      detail(7, 2, 3, { 'Tentative Price': 98.50, 'Billing Price': 97.00 }, '2026-05-09T10:00:00.000Z'),
      detail(8, 2, 4, { 'Tentative Price': 115.00, 'Billing Price': 113.50 }, '2026-05-09T10:00:00.000Z'),
      // Rate 3 - 2026-05-10
      detail(9, 3, 1, { 'vencob': 118.75, 'CTBTA': 93.00, 'CPWA': 108.50, 'Tentative Price': 118.75, 'Billing Price': 116.25 }, '2026-05-10T10:00:00.000Z'),
      detail(10, 3, 2, { 'Tentative Price': 103.50, 'Billing Price': 102.00 }, '2026-05-10T10:00:00.000Z'),
      detail(11, 3, 3, { 'Tentative Price': 93.00, 'Billing Price': 91.75 }, '2026-05-10T10:00:00.000Z'),
      detail(12, 3, 4, { 'Tentative Price': 108.50, 'Billing Price': 107.00 }, '2026-05-10T10:00:00.000Z'),
      // Rate 4 - 2026-05-11
      detail(13, 4, 1, { 'vencob': 130.00, 'CTBTA': 102.00, 'CPWA': 120.00, 'Tentative Price': 130.00, 'Billing Price': 127.50 }, '2026-05-11T10:00:00.000Z'),
      detail(14, 4, 2, { 'Tentative Price': 111.00, 'Billing Price': 109.50 }, '2026-05-11T10:00:00.000Z'),
      detail(15, 4, 3, { 'Tentative Price': 102.00, 'Billing Price': 100.50 }, '2026-05-11T10:00:00.000Z'),
      detail(16, 4, 4, { 'Tentative Price': 120.00, 'Billing Price': 118.50 }, '2026-05-11T10:00:00.000Z'),
      // Rate 5 - 2026-05-12
      detail(17, 5, 1, { 'vencob': 128.50, 'CTBTA': 100.75, 'CPWA': 118.25, 'Tentative Price': 128.50, 'Billing Price': 126.00 }, '2026-05-12T10:00:00.000Z'),
      detail(18, 5, 2, { 'Tentative Price': 109.75, 'Billing Price': 108.25 }, '2026-05-12T10:00:00.000Z'),
      detail(19, 5, 3, { 'Tentative Price': 100.75, 'Billing Price': 99.25 }, '2026-05-12T10:00:00.000Z'),
      detail(20, 5, 4, { 'Tentative Price': 118.25, 'Billing Price': 116.75 }, '2026-05-12T10:00:00.000Z')
    ]);

    await queryInterface.sequelize.query(
      `SELECT setval('rate_details_id_seq', (SELECT MAX(id) FROM rate_details));`
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('rate_details', null, {});
  }
};
