'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('hen_types', null, {});
    await queryInterface.bulkInsert('hen_types', [
  {
    id: 1,
    code: "BROILER",
    name: "Broiler",
    description: "Fast-growing meat breed",
    rates: JSON.stringify(["vencob", "CTBTA", "CPWA", "Tentative Price", "Billing Price"]),
    createdAt: new Date("2026-03-04T15:21:01.177Z"),
    updatedAt: new Date("2026-03-04T15:21:01.177Z")
  },
  {
    id: 2,
    code: "SUSSEX",
    name: "Sussex Chicken",
    description: "Sussex breed",
    rates: JSON.stringify(["Tentative Price", "Billing Price"]),
    createdAt: new Date("2026-07-09T18:22:59.225Z"),
    updatedAt: new Date("2026-07-09T18:22:59.225Z")
  },
  {
    id: 3,
    code: "LAYER",
    name: "Layer",
    description: "Egg-laying breed",
    rates: JSON.stringify(["Tentative Price", "Billing Price"]),
    createdAt: new Date("2026-03-04T15:21:01.177Z"),
    updatedAt: new Date("2026-03-04T15:21:01.177Z")
  },
  {
    id: 4,
    code: "COUNTRY",
    name: "Country",
    description: "Native / desi breed",
    rates: JSON.stringify(["Tentative Price", "Billing Price"]),
    createdAt: new Date("2026-03-04T15:21:01.177Z"),
    updatedAt: new Date("2026-03-04T15:21:01.177Z")
  }
]);
    // Reset auto-increment sequence to max id
    await queryInterface.sequelize.query(
      `SELECT setval('hen_types_id_seq', (SELECT COALESCE(MAX(id), 0) FROM hen_types));`
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('hen_types', null, {});
  }
};
