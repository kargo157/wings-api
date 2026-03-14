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
    "zone": "East Zone",
    "city": "Bangalore",
    "district": "Bengaluru Urban",
    "state": "Karnataka",
    "pin_code": "560034",
    "country": "India",
    "status": "Active",
    "discountPrice": "5.00",
    "additionalPrice": "2.50",
    "choosePrice": "CTBTA",
    "createdAt": "2026-03-04T15:21:01.193Z",
    "updatedAt": "2026-03-04T15:21:01.193Z",
    "deletedAt": null
  },
  {
    "id": 2,
    "code": "SH002",
    "name": "City Poultry Mart",
    "owner": "Anita Devi",
    "zone": "North Zone",
    "city": "Bangalore",
    "district": "Bengaluru Urban",
    "state": "Karnataka",
    "pin_code": "560001",
    "country": "India",
    "status": "Active",
    "discountPrice": "3.50",
    "additionalPrice": "1.50",
    "choosePrice": "CPWA",
    "createdAt": "2026-03-04T15:21:01.193Z",
    "updatedAt": "2026-03-04T15:21:01.193Z",
    "deletedAt": null
  },
  {
    "id": 3,
    "code": "SH003",
    "name": "Royal Chicken Shop",
    "owner": "Prakash Reddy",
    "zone": "South Zone",
    "city": "Bangalore",
    "district": "Bengaluru Urban",
    "state": "Karnataka",
    "pin_code": "560047",
    "country": "India",
    "status": "Active",
    "discountPrice": "4.00",
    "additionalPrice": "2.00",
    "choosePrice": "CTBTA",
    "createdAt": "2026-03-04T15:21:01.193Z",
    "updatedAt": "2026-03-04T15:21:01.193Z",
    "deletedAt": null
  },
  {
    "id": 4,
    "code": "SH004",
    "name": "Golden Hen Store",
    "owner": "Sunitha Rao",
    "zone": "East Zone",
    "city": "Bangalore",
    "district": "Bengaluru Urban",
    "state": "Karnataka",
    "pin_code": "560038",
    "country": "India",
    "status": "Active",
    "discountPrice": "6.00",
    "additionalPrice": "3.00",
    "choosePrice": "CPWA",
    "createdAt": "2026-03-04T15:21:01.193Z",
    "updatedAt": "2026-03-04T15:21:01.193Z",
    "deletedAt": null
  },
  {
    "id": 5,
    "code": "SH005",
    "name": "Farm Fresh Poultry",
    "owner": "Ravi Shankar",
    "zone": "North Zone",
    "city": "Bangalore",
    "district": "Bengaluru Urban",
    "state": "Karnataka",
    "pin_code": "560066",
    "country": "India",
    "status": "Active",
    "discountPrice": "2.50",
    "additionalPrice": "1.00",
    "choosePrice": "CTBTA",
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
