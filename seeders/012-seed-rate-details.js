'use strict';

// Broiler (henTypeId:1) has vencob/ctbta/cpwa rates per its hen type config
// Layer (henTypeId:2) and Country (henTypeId:3) only have tentativeRate + avgWeightPerHen

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('rate_details', null, {});
    await queryInterface.bulkInsert('rate_details', [
      // Rate 1 - 2026-05-08
      { "id": 1,  "rateId": 1, "henTypeId": 1, "tentativeRate": 120.50, "avgWeightPerHen": 2.5, "vencob": 120.50, "ctbta": 95.25,  "cpwa": 110.75, "createdAt": "2026-05-08T10:00:00.000Z", "updatedAt": "2026-05-08T10:00:00.000Z" },
      { "id": 2,  "rateId": 1, "henTypeId": 2, "tentativeRate": 95.25,  "avgWeightPerHen": 1.8, "vencob": null,   "ctbta": null,    "cpwa": null,   "createdAt": "2026-05-08T10:00:00.000Z", "updatedAt": "2026-05-08T10:00:00.000Z" },
      { "id": 3,  "rateId": 1, "henTypeId": 3, "tentativeRate": 110.75, "avgWeightPerHen": 2.0, "vencob": null,   "ctbta": null,    "cpwa": null,   "createdAt": "2026-05-08T10:00:00.000Z", "updatedAt": "2026-05-08T10:00:00.000Z" },
      // Rate 2 - 2026-05-09
      { "id": 4,  "rateId": 2, "henTypeId": 1, "tentativeRate": 125.00, "avgWeightPerHen": 2.5, "vencob": 125.00, "ctbta": 98.50,  "cpwa": 115.00, "createdAt": "2026-05-09T10:00:00.000Z", "updatedAt": "2026-05-09T10:00:00.000Z" },
      { "id": 5,  "rateId": 2, "henTypeId": 2, "tentativeRate": 98.50,  "avgWeightPerHen": 1.8, "vencob": null,   "ctbta": null,    "cpwa": null,   "createdAt": "2026-05-09T10:00:00.000Z", "updatedAt": "2026-05-09T10:00:00.000Z" },
      { "id": 6,  "rateId": 2, "henTypeId": 3, "tentativeRate": 115.00, "avgWeightPerHen": 2.0, "vencob": null,   "ctbta": null,    "cpwa": null,   "createdAt": "2026-05-09T10:00:00.000Z", "updatedAt": "2026-05-09T10:00:00.000Z" },
      // Rate 3 - 2026-05-10
      { "id": 7,  "rateId": 3, "henTypeId": 1, "tentativeRate": 118.75, "avgWeightPerHen": 2.5, "vencob": 118.75, "ctbta": 93.00,  "cpwa": 108.50, "createdAt": "2026-05-10T10:00:00.000Z", "updatedAt": "2026-05-10T10:00:00.000Z" },
      { "id": 8,  "rateId": 3, "henTypeId": 2, "tentativeRate": 93.00,  "avgWeightPerHen": 1.8, "vencob": null,   "ctbta": null,    "cpwa": null,   "createdAt": "2026-05-10T10:00:00.000Z", "updatedAt": "2026-05-10T10:00:00.000Z" },
      { "id": 9,  "rateId": 3, "henTypeId": 3, "tentativeRate": 108.50, "avgWeightPerHen": 2.0, "vencob": null,   "ctbta": null,    "cpwa": null,   "createdAt": "2026-05-10T10:00:00.000Z", "updatedAt": "2026-05-10T10:00:00.000Z" },
      // Rate 4 - 2026-05-11
      { "id": 10, "rateId": 4, "henTypeId": 1, "tentativeRate": 130.00, "avgWeightPerHen": 2.5, "vencob": 130.00, "ctbta": 102.00, "cpwa": 120.00, "createdAt": "2026-05-11T10:00:00.000Z", "updatedAt": "2026-05-11T10:00:00.000Z" },
      { "id": 11, "rateId": 4, "henTypeId": 2, "tentativeRate": 102.00, "avgWeightPerHen": 1.8, "vencob": null,   "ctbta": null,    "cpwa": null,   "createdAt": "2026-05-11T10:00:00.000Z", "updatedAt": "2026-05-11T10:00:00.000Z" },
      { "id": 12, "rateId": 4, "henTypeId": 3, "tentativeRate": 120.00, "avgWeightPerHen": 2.0, "vencob": null,   "ctbta": null,    "cpwa": null,   "createdAt": "2026-05-11T10:00:00.000Z", "updatedAt": "2026-05-11T10:00:00.000Z" },
      // Rate 5 - 2026-05-12
      { "id": 13, "rateId": 5, "henTypeId": 1, "tentativeRate": 128.50, "avgWeightPerHen": 2.5, "vencob": 128.50, "ctbta": 100.75, "cpwa": 118.25, "createdAt": "2026-05-12T10:00:00.000Z", "updatedAt": "2026-05-12T10:00:00.000Z" },
      { "id": 14, "rateId": 5, "henTypeId": 2, "tentativeRate": 100.75, "avgWeightPerHen": 1.8, "vencob": null,   "ctbta": null,    "cpwa": null,   "createdAt": "2026-05-12T10:00:00.000Z", "updatedAt": "2026-05-12T10:00:00.000Z" },
      { "id": 15, "rateId": 5, "henTypeId": 3, "tentativeRate": 118.25, "avgWeightPerHen": 2.0, "vencob": null,   "ctbta": null,    "cpwa": null,   "createdAt": "2026-05-12T10:00:00.000Z", "updatedAt": "2026-05-12T10:00:00.000Z" }
    ]);

    await queryInterface.sequelize.query(
      `SELECT setval('rate_details_id_seq', (SELECT MAX(id) FROM rate_details));`
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('rate_details', null, {});
  }
};
