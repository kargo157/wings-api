'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('rates', null, {});
    await queryInterface.bulkInsert('rates', [
      {
        "id": 1,
        "date": "2026-05-08",
        "createdAt": "2026-05-08T10:00:00.000Z",
        "updatedAt": "2026-05-08T10:00:00.000Z",
        "deletedAt": null
      },
      {
        "id": 2,
        "date": "2026-05-09",
        "createdAt": "2026-05-09T10:00:00.000Z",
        "updatedAt": "2026-05-09T10:00:00.000Z",
        "deletedAt": null
      },
      {
        "id": 3,
        "date": "2026-05-10",
        "createdAt": "2026-05-10T10:00:00.000Z",
        "updatedAt": "2026-05-10T10:00:00.000Z",
        "deletedAt": null
      },
      {
        "id": 4,
        "date": "2026-05-11",
        "createdAt": "2026-05-11T10:00:00.000Z",
        "updatedAt": "2026-05-11T10:00:00.000Z",
        "deletedAt": null
      },
      {
        "id": 5,
        "date": "2026-05-12",
        "createdAt": "2026-05-12T10:00:00.000Z",
        "updatedAt": "2026-05-12T10:00:00.000Z",
        "deletedAt": null
      }
    ]);

    await queryInterface.sequelize.query(
      `SELECT setval('rates_id_seq', (SELECT MAX(id) FROM rates));`
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('rates', null, {});
  }
};
