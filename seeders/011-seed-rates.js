'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('rates', null, {});
    await queryInterface.bulkInsert('rates', [
      {
        "id": 1,
        "date": "2026-03-10",
        "vencob": 120.50,
        "ctbta": 95.25,
        "cpwa": 110.75,
        "createdAt": "2026-03-10T10:00:00.000Z",
        "updatedAt": "2026-03-10T10:00:00.000Z",
        "deletedAt": null
      },
      {
        "id": 2,
        "date": "2026-03-11",
        "vencob": 125.00,
        "ctbta": 98.50,
        "cpwa": 115.00,
        "createdAt": "2026-03-11T10:00:00.000Z",
        "updatedAt": "2026-03-11T10:00:00.000Z",
        "deletedAt": null
      },
      {
        "id": 3,
        "date": "2026-03-12",
        "vencob": 118.75,
        "ctbta": 93.00,
        "cpwa": 108.50,
        "createdAt": "2026-03-12T10:00:00.000Z",
        "updatedAt": "2026-03-12T10:00:00.000Z",
        "deletedAt": null
      },
      {
        "id": 4,
        "date": "2026-03-13",
        "vencob": 130.00,
        "ctbta": 102.00,
        "cpwa": 120.00,
        "createdAt": "2026-03-13T10:00:00.000Z",
        "updatedAt": "2026-03-13T10:00:00.000Z",
        "deletedAt": null
      },
      {
        "id": 5,
        "date": "2026-03-14",
        "vencob": 128.50,
        "ctbta": 100.75,
        "cpwa": 118.25,
        "createdAt": "2026-03-14T10:00:00.000Z",
        "updatedAt": "2026-03-14T10:00:00.000Z",
        "deletedAt": null
      },
      {
        "id": 6,
        "date": "2026-03-19",
        "vencob": 132.00,
        "ctbta": 104.50,
        "cpwa": 122.00,
        "createdAt": "2026-03-19T10:00:00.000Z",
        "updatedAt": "2026-03-19T10:00:00.000Z",
        "deletedAt": null
      }
    ]);

    // Reset sequence after seeding with explicit IDs
    await queryInterface.sequelize.query(
      `SELECT setval('rates_id_seq', (SELECT MAX(id) FROM rates));`
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('rates', null, {});
  }
};
