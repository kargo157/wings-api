'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('poultry_orders', null, {});
    await queryInterface.bulkInsert('poultry_orders', [
      {
        "id": 1,
        "poultryOrderCode": "PF001-010326-1",
        "date": "2026-03-01T00:00:00.000Z",
        "poultryFarmId": 1,
        "poultryFarmName": "Green Valley Poultry Farm",
        "vehicleId": 1,
        "registrationNumber": "KA-01-AA-1001",
        "driverId": 5,
        "driverName": "Ravi Kumar",
        "birds": 100,
        "totalWeight": "100.00",
        "deliveredWeight": "100.00",
        "tentativePrice": "100.00",
        "billingPrice": "100.00",
        "status": "Completed",
        "createdAt": "2026-03-01T08:00:00.000Z",
        "updatedAt": "2026-03-01T10:00:00.000Z"
      },
      {
        "id": 2,
        "poultryOrderCode": "PF002-010326-1",
        "date": "2026-03-01T00:00:00.000Z",
        "poultryFarmId": 2,
        "poultryFarmName": "Sunrise Hen Farm",
        "vehicleId": 2,
        "registrationNumber": "KA-02-BB-2002",
        "driverId": 6,
        "driverName": "Suresh Patel",
        "birds": 150,
        "totalWeight": "150.00",
        "deliveredWeight": "150.00",
        "tentativePrice": "95.00",
        "billingPrice": "95.00",
        "status": "Completed",
        "createdAt": "2026-03-01T08:30:00.000Z",
        "updatedAt": "2026-03-01T10:30:00.000Z"
      },
      {
        "id": 3,
        "poultryOrderCode": "PF001-020326-1",
        "date": "2026-03-02T00:00:00.000Z",
        "poultryFarmId": 1,
        "poultryFarmName": "Green Valley Poultry Farm",
        "vehicleId": 1,
        "registrationNumber": "KA-01-AA-1001",
        "driverId": 5,
        "driverName": "Ravi Kumar",
        "birds": 200,
        "totalWeight": "200.00",
        "deliveredWeight": "200.00",
        "tentativePrice": "102.00",
        "billingPrice": "102.00",
        "status": "Completed",
        "createdAt": "2026-03-02T08:00:00.000Z",
        "updatedAt": "2026-03-02T10:00:00.000Z"
      },
      {
        "id": 4,
        "poultryOrderCode": "PF002-030326-1",
        "date": "2026-03-03T00:00:00.000Z",
        "poultryFarmId": 2,
        "poultryFarmName": "Sunrise Hen Farm",
        "vehicleId": 2,
        "registrationNumber": "KA-02-BB-2002",
        "driverId": 6,
        "driverName": "Suresh Patel",
        "birds": 120,
        "totalWeight": "120.00",
        "deliveredWeight": "120.00",
        "tentativePrice": "98.00",
        "billingPrice": "98.00",
        "status": "Completed",
        "createdAt": "2026-03-03T08:00:00.000Z",
        "updatedAt": "2026-03-03T10:00:00.000Z"
      },
      {
        "id": 5,
        "poultryOrderCode": "PF001-040326-1",
        "date": "2026-03-04T00:00:00.000Z",
        "poultryFarmId": 1,
        "poultryFarmName": "Green Valley Poultry Farm",
        "vehicleId": 3,
        "registrationNumber": "KA-03-CC-3003",
        "driverId": 7,
        "driverName": "Dinesh Verma",
        "birds": 300,
        "totalWeight": "300.00",
        "deliveredWeight": "300.00",
        "tentativePrice": "105.00",
        "billingPrice": "105.00",
        "status": "Completed",
        "createdAt": "2026-03-04T08:00:00.000Z",
        "updatedAt": "2026-03-04T10:00:00.000Z"
      },
      {
        "id": 6,
        "poultryOrderCode": "PF002-050326-1",
        "date": "2026-03-05T00:00:00.000Z",
        "poultryFarmId": 2,
        "poultryFarmName": "Sunrise Hen Farm",
        "vehicleId": 4,
        "registrationNumber": "KA-04-DD-4004",
        "driverId": 8,
        "driverName": "Manoj Singh",
        "birds": 250,
        "totalWeight": "250.00",
        "deliveredWeight": "250.00",
        "tentativePrice": "97.00",
        "billingPrice": "97.00",
        "status": "Completed",
        "createdAt": "2026-03-05T08:00:00.000Z",
        "updatedAt": "2026-03-05T10:00:00.000Z"
      }
    ]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('poultry_orders', null, {});
  }
};
