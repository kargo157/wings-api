'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('shops', null, {});
    await queryInterface.bulkInsert('shops', [
  {
    "id": 1,
    "code": "SH001",
    "name": "Fresh Chicken Center",
    "owner": "Mohan Kumar",
    "phoneNumber": "9300000001",
    "location": "Jayanagar, Bangalore",
    "status": "Active",
    "discountPrice": "5.00",
    "createdAt": "2026-03-04T15:21:01.193Z",
    "updatedAt": "2026-03-04T15:21:01.193Z",
    "deletedAt": null
  },
  {
    "id": 2,
    "code": "SH002",
    "name": "City Poultry Mart",
    "owner": "Anita Devi",
    "phoneNumber": "9300000002",
    "location": "Marathahalli, Bangalore",
    "status": "Active",
    "discountPrice": "3.50",
    "createdAt": "2026-03-04T15:21:01.193Z",
    "updatedAt": "2026-03-04T15:21:01.193Z",
    "deletedAt": null
  },
  {
    "id": 3,
    "code": "SH003",
    "name": "Royal Chicken Shop",
    "owner": "Prakash Reddy",
    "phoneNumber": "9300000003",
    "location": "Koramangala, Bangalore",
    "status": "Active",
    "discountPrice": "4.00",
    "createdAt": "2026-03-04T15:21:01.193Z",
    "updatedAt": "2026-03-04T15:21:01.193Z",
    "deletedAt": null
  },
  {
    "id": 4,
    "code": "SH004",
    "name": "Golden Hen Store",
    "owner": "Sunitha Rao",
    "phoneNumber": "9300000004",
    "location": "Indiranagar, Bangalore",
    "status": "Active",
    "discountPrice": "6.00",
    "createdAt": "2026-03-04T15:21:01.193Z",
    "updatedAt": "2026-03-04T15:21:01.193Z",
    "deletedAt": null
  },
  {
    "id": 5,
    "code": "SH005",
    "name": "Farm Fresh Poultry",
    "owner": "Ravi Shankar",
    "phoneNumber": "9300000005",
    "location": "Whitefield, Bangalore",
    "status": "Active",
    "discountPrice": "2.50",
    "createdAt": "2026-03-04T15:21:01.193Z",
    "updatedAt": "2026-03-04T15:21:01.193Z",
    "deletedAt": null
  }
]);
    // Reset auto-increment sequence to max id
    await queryInterface.sequelize.query(
      `SELECT setval('shops_id_seq', (SELECT COALESCE(MAX(id), 0) FROM shops));`
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('shops', null, {});
  }
};
