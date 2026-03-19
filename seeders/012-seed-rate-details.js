'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('rate_details', null, {});
    await queryInterface.bulkInsert('rate_details', [
      // Rate 1 - 2026-03-10
      {
        "id": 1,
        "rateId": 1,
        "henTypeId": 1,
        "tentativeRate": 120.50,
        "avgWeightPerHen": 2.5,
        "createdAt": "2026-03-10T10:00:00.000Z",
        "updatedAt": "2026-03-10T10:00:00.000Z"
      },
      {
        "id": 2,
        "rateId": 1,
        "henTypeId": 2,
        "tentativeRate": 95.25,
        "avgWeightPerHen": 1.8,
        "createdAt": "2026-03-10T10:00:00.000Z",
        "updatedAt": "2026-03-10T10:00:00.000Z"
      },
      {
        "id": 3,
        "rateId": 1,
        "henTypeId": 3,
        "tentativeRate": 110.75,
        "avgWeightPerHen": 2.0,
        "createdAt": "2026-03-10T10:00:00.000Z",
        "updatedAt": "2026-03-10T10:00:00.000Z"
      },
      // Rate 2 - 2026-03-11
      {
        "id": 4,
        "rateId": 2,
        "henTypeId": 1,
        "tentativeRate": 125.00,
        "avgWeightPerHen": 2.5,
        "createdAt": "2026-03-11T10:00:00.000Z",
        "updatedAt": "2026-03-11T10:00:00.000Z"
      },
      {
        "id": 5,
        "rateId": 2,
        "henTypeId": 2,
        "tentativeRate": 98.50,
        "avgWeightPerHen": 1.8,
        "createdAt": "2026-03-11T10:00:00.000Z",
        "updatedAt": "2026-03-11T10:00:00.000Z"
      },
      {
        "id": 6,
        "rateId": 2,
        "henTypeId": 3,
        "tentativeRate": 115.00,
        "avgWeightPerHen": 2.0,
        "createdAt": "2026-03-11T10:00:00.000Z",
        "updatedAt": "2026-03-11T10:00:00.000Z"
      },
      // Rate 3 - 2026-03-12
      {
        "id": 7,
        "rateId": 3,
        "henTypeId": 1,
        "tentativeRate": 118.75,
        "avgWeightPerHen": 2.5,
        "createdAt": "2026-03-12T10:00:00.000Z",
        "updatedAt": "2026-03-12T10:00:00.000Z"
      },
      {
        "id": 8,
        "rateId": 3,
        "henTypeId": 2,
        "tentativeRate": 93.00,
        "avgWeightPerHen": 1.8,
        "createdAt": "2026-03-12T10:00:00.000Z",
        "updatedAt": "2026-03-12T10:00:00.000Z"
      },
      {
        "id": 9,
        "rateId": 3,
        "henTypeId": 3,
        "tentativeRate": 108.50,
        "avgWeightPerHen": 2.0,
        "createdAt": "2026-03-12T10:00:00.000Z",
        "updatedAt": "2026-03-12T10:00:00.000Z"
      },
      // Rate 4 - 2026-03-13
      {
        "id": 10,
        "rateId": 4,
        "henTypeId": 1,
        "tentativeRate": 130.00,
        "avgWeightPerHen": 2.5,
        "createdAt": "2026-03-13T10:00:00.000Z",
        "updatedAt": "2026-03-13T10:00:00.000Z"
      },
      {
        "id": 11,
        "rateId": 4,
        "henTypeId": 2,
        "tentativeRate": 102.00,
        "avgWeightPerHen": 1.8,
        "createdAt": "2026-03-13T10:00:00.000Z",
        "updatedAt": "2026-03-13T10:00:00.000Z"
      },
      {
        "id": 12,
        "rateId": 4,
        "henTypeId": 3,
        "tentativeRate": 120.00,
        "avgWeightPerHen": 2.0,
        "createdAt": "2026-03-13T10:00:00.000Z",
        "updatedAt": "2026-03-13T10:00:00.000Z"
      },
      // Rate 5 - 2026-03-14
      {
        "id": 13,
        "rateId": 5,
        "henTypeId": 1,
        "tentativeRate": 128.50,
        "avgWeightPerHen": 2.5,
        "createdAt": "2026-03-14T10:00:00.000Z",
        "updatedAt": "2026-03-14T10:00:00.000Z"
      },
      {
        "id": 14,
        "rateId": 5,
        "henTypeId": 2,
        "tentativeRate": 100.75,
        "avgWeightPerHen": 1.8,
        "createdAt": "2026-03-14T10:00:00.000Z",
        "updatedAt": "2026-03-14T10:00:00.000Z"
      },
      {
        "id": 15,
        "rateId": 5,
        "henTypeId": 3,
        "tentativeRate": 118.25,
        "avgWeightPerHen": 2.0,
        "createdAt": "2026-03-14T10:00:00.000Z",
        "updatedAt": "2026-03-14T10:00:00.000Z"
      },
      // Rate 6 - 2026-03-19 (today)
      {
        "id": 16,
        "rateId": 6,
        "henTypeId": 1,
        "tentativeRate": 132.00,
        "avgWeightPerHen": 2.5,
        "createdAt": "2026-03-19T10:00:00.000Z",
        "updatedAt": "2026-03-19T10:00:00.000Z"
      },
      {
        "id": 17,
        "rateId": 6,
        "henTypeId": 2,
        "tentativeRate": 104.50,
        "avgWeightPerHen": 1.8,
        "createdAt": "2026-03-19T10:00:00.000Z",
        "updatedAt": "2026-03-19T10:00:00.000Z"
      },
      {
        "id": 18,
        "rateId": 6,
        "henTypeId": 3,
        "tentativeRate": 122.00,
        "avgWeightPerHen": 2.0,
        "createdAt": "2026-03-19T10:00:00.000Z",
        "updatedAt": "2026-03-19T10:00:00.000Z"
      }
    ]);

    // Reset sequence after seeding with explicit IDs
    await queryInterface.sequelize.query(
      `SELECT setval('rate_details_id_seq', (SELECT MAX(id) FROM rate_details));`
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('rate_details', null, {});
  }
};
