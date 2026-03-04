'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('delivery_expenses', null, {});
    await queryInterface.bulkInsert('delivery_expenses', [
      {
        "id": "e110d8d3-2de5-48ad-8fba-d4fae18b2281",
        "poultryOrderId": 1,
        "poultryOrderCode": "PF001-010326-1",
        "driverName": "Ravi Kumar",
        "driverId": 5,
        "vehicleId": 1,
        "registrationNumber": "KA-01-AA-1001",
        "expenseDate": "2026-03-01",
        "tiffin": "50.00",
        "lunch": "120.00",
        "dinner": "150.00",
        "tea": "30.00",
        "fine": "0.00",
        "extraCharges": "20.00",
        "startKm": "1200.00",
        "endKm": "1350.00",
        "notes": "Normal trip",
        "createdAt": "2026-03-01T18:00:00.000Z",
        "updatedAt": "2026-03-01T18:00:00.000Z"
      },
      {
        "id": "e110d8d3-2de5-48ad-8fba-d4fae18b2282",
        "poultryOrderId": 2,
        "poultryOrderCode": "PF002-010326-1",
        "driverName": "Suresh Patel",
        "driverId": 6,
        "vehicleId": 2,
        "registrationNumber": "KA-02-BB-2002",
        "expenseDate": "2026-03-01",
        "tiffin": "60.00",
        "lunch": "150.00",
        "dinner": "100.00",
        "tea": "40.00",
        "fine": "500.00",
        "extraCharges": "0.00",
        "startKm": "5400.00",
        "endKm": "5600.00",
        "notes": "Traffic fine paid",
        "createdAt": "2026-03-01T19:00:00.000Z",
        "updatedAt": "2026-03-01T19:00:00.000Z"
      },
      {
        "id": "e110d8d3-2de5-48ad-8fba-d4fae18b2283",
        "poultryOrderId": 3,
        "poultryOrderCode": "PF001-020326-1",
        "driverName": "Ravi Kumar",
        "driverId": 5,
        "vehicleId": 1,
        "registrationNumber": "KA-01-AA-1001",
        "expenseDate": "2026-03-02",
        "tiffin": "50.00",
        "lunch": "110.00",
        "dinner": "120.00",
        "tea": "20.00",
        "fine": "0.00",
        "extraCharges": "100.00",
        "startKm": "1350.00",
        "endKm": "1500.00",
        "notes": "Extra helper charge",
        "createdAt": "2026-03-02T18:00:00.000Z",
        "updatedAt": "2026-03-02T18:00:00.000Z"
      },
      {
        "id": "e110d8d3-2de5-48ad-8fba-d4fae18b2284",
        "poultryOrderId": 4,
        "poultryOrderCode": "PF002-030326-1",
        "driverName": "Suresh Patel",
        "driverId": 6,
        "vehicleId": 2,
        "registrationNumber": "KA-02-BB-2002",
        "expenseDate": "2026-03-03",
        "tiffin": "40.00",
        "lunch": "130.00",
        "dinner": "0.00",
        "tea": "30.00",
        "fine": "0.00",
        "extraCharges": "0.00",
        "startKm": "5600.00",
        "endKm": "5720.00",
        "notes": null,
        "createdAt": "2026-03-03T18:00:00.000Z",
        "updatedAt": "2026-03-03T18:00:00.000Z"
      },
      {
        "id": "e110d8d3-2de5-48ad-8fba-d4fae18b2285",
        "poultryOrderId": 5,
        "poultryOrderCode": "PF001-040326-1",
        "driverName": "Dinesh Verma",
        "driverId": 7,
        "vehicleId": 3,
        "registrationNumber": "KA-03-CC-3003",
        "expenseDate": "2026-03-04",
        "tiffin": "100.00",
        "lunch": "200.00",
        "dinner": "200.00",
        "tea": "50.00",
        "fine": "0.00",
        "extraCharges": "0.00",
        "startKm": "8900.00",
        "endKm": "9150.00",
        "notes": null,
        "createdAt": "2026-03-04T18:00:00.000Z",
        "updatedAt": "2026-03-04T18:00:00.000Z"
      }
    ]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('delivery_expenses', null, {});
  }
};
