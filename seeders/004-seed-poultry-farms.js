'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('poultry_farms', null, {});
    await queryInterface.bulkInsert('poultry_farms', [
  {
    "id": 1,
    "code": "PF001",
    "name": "Green Valley Poultry Farm",
    "location": "Kengeri, Bangalore Rural",
    "owner": "Ramesh Gowda",
    "pointOfContactName": "Suresh Kumar",
    "pointOfContactPhone": "9200000001",
    "phone": "9200000002",
    "status": "Active",
    "createdAt": "2026-03-04T15:21:01.185Z",
    "updatedAt": "2026-03-04T15:21:01.185Z"
  },
  {
    "id": 2,
    "code": "PF002",
    "name": "Sunrise Hen Farm",
    "location": "Nelamangala, Bangalore",
    "owner": "Lakshmi Devi",
    "pointOfContactName": "Venkatesh",
    "pointOfContactPhone": "9200000003",
    "phone": "9200000004",
    "status": "Active",
    "createdAt": "2026-03-04T15:21:01.185Z",
    "updatedAt": "2026-03-04T15:21:01.185Z"
  }
]);
    // Reset auto-increment sequence to max id
    await queryInterface.sequelize.query(
      `SELECT setval('poultry_farms_id_seq', (SELECT COALESCE(MAX(id), 0) FROM poultry_farms));`
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('poultry_farms', null, {});
  }
};
