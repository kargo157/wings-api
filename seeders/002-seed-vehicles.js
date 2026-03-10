'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('vehicles', null, {});
    await queryInterface.bulkInsert('vehicles', [
  {
    "id": 1,
    "registrationNumber": "KA-01-AA-1001",
    "vehicleType": "truck",
    "make": "Tata",
    "model": "Ace",
    "year": 2022,
    "henCapacity": 2000,
    "status": "Active",
    "createdAt": "2026-03-04T15:21:01.168Z",
    "updatedAt": "2026-03-04T15:21:01.168Z",
    "deletedAt": null
  },
  {
    "id": 2,
    "registrationNumber": "KA-02-BB-2002",
    "vehicleType": "truck",
    "make": "Mahindra",
    "model": "Bolero",
    "year": 2023,
    "henCapacity": 1500,
    "status": "Active",
    "createdAt": "2026-03-04T15:21:01.168Z",
    "updatedAt": "2026-03-04T15:21:01.168Z",
    "deletedAt": null
  },
  {
    "id": 3,
    "registrationNumber": "KA-03-CC-3003",
    "vehicleType": "van",
    "make": "Force",
    "model": "Traveller",
    "year": 2022,
    "henCapacity": 3000,
    "status": "Active",
    "createdAt": "2026-03-04T15:21:01.168Z",
    "updatedAt": "2026-03-04T15:21:01.168Z",
    "deletedAt": null
  },
  {
    "id": 4,
    "registrationNumber": "KA-04-DD-4004",
    "vehicleType": "truck",
    "make": "Ashok Leyland",
    "model": "Dost",
    "year": 2023,
    "henCapacity": 2500,
    "status": "Active",
    "createdAt": "2026-03-04T15:21:01.168Z",
    "updatedAt": "2026-03-04T15:21:01.168Z",
    "deletedAt": null
  },
  {
    "id": 5,
    "registrationNumber": "KA-05-EE-5005",
    "vehicleType": "pickup",
    "make": "Tata",
    "model": "Xenon",
    "year": 2021,
    "henCapacity": 1000,
    "status": "Active",
    "createdAt": "2026-03-04T15:21:01.168Z",
    "updatedAt": "2026-03-04T15:21:01.168Z",
    "deletedAt": null
  }
]);
    // Reset auto-increment sequence to max id
    await queryInterface.sequelize.query(
      `SELECT setval('vehicles_id_seq', (SELECT COALESCE(MAX(id), 0) FROM vehicles));`
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('vehicles', null, {});
  }
};
