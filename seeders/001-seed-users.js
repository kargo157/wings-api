'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('users', null, {});
    await queryInterface.bulkInsert('users', [
  {
    "id": 1,
    "username": "admin1",
    "firstName": "Arjun",
    "lastName": "Sharma",
    "email": "admin1@wings.com",
    "phone": "9100000001",
    "role": "admin",
    "status": "Active",
    "createdAt": "2026-03-04T15:21:01.136Z",
    "updatedAt": "2026-03-04T15:21:01.136Z",
    "deletedAt": null
  },
  {
    "id": 2,
    "username": "admin2",
    "firstName": "Priya",
    "lastName": "Nair",
    "email": "admin2@wings.com",
    "phone": "9100000002",
    "role": "admin",
    "status": "Active",
    "createdAt": "2026-03-04T15:21:01.136Z",
    "updatedAt": "2026-03-04T15:21:01.136Z",
    "deletedAt": null
  },
  {
    "id": 3,
    "username": "agent1",
    "firstName": "Kiran",
    "lastName": "Rao",
    "email": "agent1@wings.com",
    "phone": "9100000003",
    "role": "manager",
    "status": "Active",
    "createdAt": "2026-03-04T15:21:01.136Z",
    "updatedAt": "2026-03-04T15:21:01.136Z",
    "deletedAt": null
  },
  {
    "id": 4,
    "username": "agent2",
    "firstName": "Meena",
    "lastName": "Iyer",
    "email": "agent2@wings.com",
    "phone": "9100000004",
    "role": "manager",
    "status": "Active",
    "createdAt": "2026-03-04T15:21:01.136Z",
    "updatedAt": "2026-03-04T15:21:01.136Z",
    "deletedAt": null
  },
  {
    "id": 5,
    "username": "driver1",
    "firstName": "Ravi",
    "lastName": "Kumar",
    "email": "driver1@wings.com",
    "phone": "9100000005",
    "role": "driver",
    "status": "Active",
    "createdAt": "2026-03-04T15:21:01.136Z",
    "updatedAt": "2026-03-04T15:21:01.136Z",
    "deletedAt": null
  },
  {
    "id": 6,
    "username": "driver2",
    "firstName": "Suresh",
    "lastName": "Patel",
    "email": "driver2@wings.com",
    "phone": "9100000006",
    "role": "driver",
    "status": "Active",
    "createdAt": "2026-03-04T15:21:01.136Z",
    "updatedAt": "2026-03-04T15:21:01.136Z",
    "deletedAt": null
  },
  {
    "id": 7,
    "username": "driver3",
    "firstName": "Dinesh",
    "lastName": "Verma",
    "email": "driver3@wings.com",
    "phone": "9100000007",
    "role": "driver",
    "status": "Active",
    "createdAt": "2026-03-04T15:21:01.136Z",
    "updatedAt": "2026-03-04T15:21:01.136Z",
    "deletedAt": null
  },
  {
    "id": 8,
    "username": "driver4",
    "firstName": "Manoj",
    "lastName": "Singh",
    "email": "driver4@wings.com",
    "phone": "9100000008",
    "role": "driver",
    "status": "Active",
    "createdAt": "2026-03-04T15:21:01.136Z",
    "updatedAt": "2026-03-04T15:21:01.136Z",
    "deletedAt": null
  },
  {
    "id": 9,
    "username": "driver5",
    "firstName": "Anil",
    "lastName": "Yadav",
    "email": "driver5@wings.com",
    "phone": "9100000009",
    "role": "driver",
    "status": "Active",
    "createdAt": "2026-03-04T15:21:01.136Z",
    "updatedAt": "2026-03-04T15:21:01.136Z",
    "deletedAt": null
  }
]);
    // Reset auto-increment sequence to max id
    await queryInterface.sequelize.query(
      `SELECT setval('users_id_seq', (SELECT COALESCE(MAX(id), 0) FROM users));`
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('users', null, {});
  }
};
