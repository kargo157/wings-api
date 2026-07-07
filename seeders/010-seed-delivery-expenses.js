'use strict';

/**
 * Delivery Expenses seed — one record per poultry order (14 total)
 * expense id UUIDs follow pattern: e0000000-0000-0000-0000-{seq 01-0e}
 *
 * Vehicle KM progression (cumulative per vehicle):
 *   V1 (KA-01-AA-1001): days 4,6,8,10  → 1350→1510, 1510→1670, 1670→1830, 1830→2000
 *   V2 (KA-02-BB-2002): days 4,6,8,10  → 5600→5760, 5760→5910, 5910→6070, 6070→6240
 *   V3 (KA-03-CC-3003): days 5,7,9      → 9150→9360, 9360→9620, 9620→9870
 *   V4 (KA-04-DD-4004): days 5,7,9      → 3500→3720, 3720→3960, 3960→4190
 *
 * @type {import('sequelize-cli').Migration}
 */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('delivery_expenses', null, {});
    await queryInterface.bulkInsert('delivery_expenses', [

      // ── March 4 ────────────────────────────────────────────────────
      {
        "id": "e0000000-0000-0000-0000-000000000001",
        "poultryOrderId": 1,
        "poultryOrderCode": "PF001-040326-1",
        "driverName": "Ravi Kumar",
        "driverId": 5,
        "vehicleId": 1,
        "registrationNumber": "KA-01-AA-1001",
        "expenseDate": "2026-07-03T18:00:00.000Z",
        "tiffin": "50.00",
        "lunch": "120.00",
        "dinner": "140.00",
        "tea": "30.00",
        "fine": "0.00",
        "extraCharges": "20.00",
        "startKm": "1350.00",
        "endKm": "1510.00",
        "notes": "Normal trip",
        "createdAt": "2026-03-04T18:00:00.000Z",
        "updatedAt": "2026-03-04T18:00:00.000Z"
      },
      {
        "id": "e0000000-0000-0000-0000-000000000002",
        "poultryOrderId": 2,
        "poultryOrderCode": "PF002-040326-1",
        "driverName": "Suresh Patel",
        "driverId": 6,
        "vehicleId": 2,
        "registrationNumber": "KA-02-BB-2002",
        "expenseDate": "2026-07-04T19:00:00.000Z",
        "tiffin": "60.00",
        "lunch": "150.00",
        "dinner": "130.00",
        "tea": "40.00",
        "fine": "0.00",
        "extraCharges": "0.00",
        "startKm": "5600.00",
        "endKm": "5760.00",
        "notes": null,
        "createdAt": "2026-03-04T19:00:00.000Z",
        "updatedAt": "2026-03-04T19:00:00.000Z"
      },

      // ── March 5 ────────────────────────────────────────────────────
      {
        "id": "e0000000-0000-0000-0000-000000000003",
        "poultryOrderId": 3,
        "poultryOrderCode": "PF001-050326-1",
        "driverName": "Dinesh Verma",
        "driverId": 7,
        "vehicleId": 3,
        "registrationNumber": "KA-03-CC-3003",
        "expenseDate": "2026-07-05T18:00:00.000Z",
        "tiffin": "80.00",
        "lunch": "160.00",
        "dinner": "170.00",
        "tea": "40.00",
        "fine": "0.00",
        "extraCharges": "50.00",
        "startKm": "9150.00",
        "endKm": "9360.00",
        "notes": "Extra helper hired",
        "createdAt": "2026-03-05T18:00:00.000Z",
        "updatedAt": "2026-03-05T18:00:00.000Z"
      },
      {
        "id": "e0000000-0000-0000-0000-000000000004",
        "poultryOrderId": 4,
        "poultryOrderCode": "PF002-050326-1",
        "driverName": "Manoj Singh",
        "driverId": 8,
        "vehicleId": 4,
        "registrationNumber": "KA-04-DD-4004",
        "expenseDate": "2026-07-06T19:00:00.000Z",
        "tiffin": "70.00",
        "lunch": "140.00",
        "dinner": "150.00",
        "tea": "35.00",
        "fine": "0.00",
        "extraCharges": "0.00",
        "startKm": "3500.00",
        "endKm": "3720.00",
        "notes": null,
        "createdAt": "2026-03-05T19:00:00.000Z",
        "updatedAt": "2026-03-05T19:00:00.000Z"
      },

      // ── March 6 ────────────────────────────────────────────────────
      {
        "id": "e0000000-0000-0000-0000-000000000005",
        "poultryOrderId": 5,
        "poultryOrderCode": "PF001-060326-1",
        "driverName": "Ravi Kumar",
        "driverId": 5,
        "vehicleId": 1,
        "registrationNumber": "KA-01-AA-1001",
        "expenseDate": "2026-07-07T18:00:00.000Z",
        "tiffin": "50.00",
        "lunch": "130.00",
        "dinner": "160.00",
        "tea": "30.00",
        "fine": "0.00",
        "extraCharges": "0.00",
        "startKm": "1510.00",
        "endKm": "1670.00",
        "notes": null,
        "createdAt": "2026-03-06T18:00:00.000Z",
        "updatedAt": "2026-03-06T18:00:00.000Z"
      },
      {
        "id": "e0000000-0000-0000-0000-000000000006",
        "poultryOrderId": 6,
        "poultryOrderCode": "PF002-060326-1",
        "driverName": "Suresh Patel",
        "driverId": 6,
        "vehicleId": 2,
        "registrationNumber": "KA-02-BB-2002",
        "expenseDate": "2026-07-03T19:00:00.000Z",
        "tiffin": "60.00",
        "lunch": "140.00",
        "dinner": "120.00",
        "tea": "40.00",
        "fine": "500.00",
        "extraCharges": "0.00",
        "startKm": "5760.00",
        "endKm": "5910.00",
        "notes": "Traffic fine paid",
        "createdAt": "2026-03-06T19:00:00.000Z",
        "updatedAt": "2026-03-06T19:00:00.000Z"
      },

      // ── March 7 ────────────────────────────────────────────────────
      {
        "id": "e0000000-0000-0000-0000-000000000007",
        "poultryOrderId": 7,
        "poultryOrderCode": "PF001-070326-1",
        "driverName": "Dinesh Verma",
        "driverId": 7,
        "vehicleId": 3,
        "registrationNumber": "KA-03-CC-3003",
        "expenseDate": "2026-07-04T18:00:00.000Z",
        "tiffin": "90.00",
        "lunch": "180.00",
        "dinner": "190.00",
        "tea": "45.00",
        "fine": "0.00",
        "extraCharges": "100.00",
        "startKm": "9360.00",
        "endKm": "9620.00",
        "notes": "Toll charges included",
        "createdAt": "2026-03-07T18:00:00.000Z",
        "updatedAt": "2026-03-07T18:00:00.000Z"
      },
      {
        "id": "e0000000-0000-0000-0000-000000000008",
        "poultryOrderId": 8,
        "poultryOrderCode": "PF002-070326-1",
        "driverName": "Manoj Singh",
        "driverId": 8,
        "vehicleId": 4,
        "registrationNumber": "KA-04-DD-4004",
        "expenseDate": "2026-07-05T19:00:00.000Z",
        "tiffin": "70.00",
        "lunch": "150.00",
        "dinner": "160.00",
        "tea": "35.00",
        "fine": "0.00",
        "extraCharges": "0.00",
        "startKm": "3720.00",
        "endKm": "3960.00",
        "notes": null,
        "createdAt": "2026-03-07T19:00:00.000Z",
        "updatedAt": "2026-03-07T19:00:00.000Z"
      },

      // ── March 8 ────────────────────────────────────────────────────
      {
        "id": "e0000000-0000-0000-0000-000000000009",
        "poultryOrderId": 9,
        "poultryOrderCode": "PF001-080326-1",
        "driverName": "Ravi Kumar",
        "driverId": 5,
        "vehicleId": 1,
        "registrationNumber": "KA-01-AA-1001",
        "expenseDate": "2026-07-06T18:00:00.000Z",
        "tiffin": "50.00",
        "lunch": "120.00",
        "dinner": "130.00",
        "tea": "30.00",
        "fine": "0.00",
        "extraCharges": "0.00",
        "startKm": "1670.00",
        "endKm": "1830.00",
        "notes": null,
        "createdAt": "2026-03-08T18:00:00.000Z",
        "updatedAt": "2026-03-08T18:00:00.000Z"
      },
      {
        "id": "e0000000-0000-0000-0000-00000000000a",
        "poultryOrderId": 10,
        "poultryOrderCode": "PF002-080326-1",
        "driverName": "Suresh Patel",
        "driverId": 6,
        "vehicleId": 2,
        "registrationNumber": "KA-02-BB-2002",
        "expenseDate": "2026-07-07T19:00:00.000Z",
        "tiffin": "60.00",
        "lunch": "145.00",
        "dinner": "135.00",
        "tea": "40.00",
        "fine": "0.00",
        "extraCharges": "0.00",
        "startKm": "5910.00",
        "endKm": "6070.00",
        "notes": null,
        "createdAt": "2026-03-08T19:00:00.000Z",
        "updatedAt": "2026-03-08T19:00:00.000Z"
      },

      // ── March 9 ────────────────────────────────────────────────────
      {
        "id": "e0000000-0000-0000-0000-00000000000b",
        "poultryOrderId": 11,
        "poultryOrderCode": "PF001-090326-1",
        "driverName": "Dinesh Verma",
        "driverId": 7,
        "vehicleId": 3,
        "registrationNumber": "KA-03-CC-3003",
        "expenseDate": "2026-07-03T18:00:00.000Z",
        "tiffin": "85.00",
        "lunch": "170.00",
        "dinner": "180.00",
        "tea": "45.00",
        "fine": "0.00",
        "extraCharges": "0.00",
        "startKm": "9620.00",
        "endKm": "9870.00",
        "notes": null,
        "createdAt": "2026-03-09T18:00:00.000Z",
        "updatedAt": "2026-03-09T18:00:00.000Z"
      },
      {
        "id": "e0000000-0000-0000-0000-00000000000c",
        "poultryOrderId": 12,
        "poultryOrderCode": "PF002-090326-1",
        "driverName": "Manoj Singh",
        "driverId": 8,
        "vehicleId": 4,
        "registrationNumber": "KA-04-DD-4004",
        "expenseDate": "2026-07-04T19:00:00.000Z",
        "tiffin": "65.00",
        "lunch": "130.00",
        "dinner": "140.00",
        "tea": "35.00",
        "fine": "0.00",
        "extraCharges": "0.00",
        "startKm": "3960.00",
        "endKm": "4190.00",
        "notes": null,
        "createdAt": "2026-03-09T19:00:00.000Z",
        "updatedAt": "2026-03-09T19:00:00.000Z"
      },

      // ── March 10 ───────────────────────────────────────────────────
      {
        "id": "e0000000-0000-0000-0000-00000000000d",
        "poultryOrderId": 13,
        "poultryOrderCode": "PF001-100326-1",
        "driverName": "Ravi Kumar",
        "driverId": 5,
        "vehicleId": 1,
        "registrationNumber": "KA-01-AA-1001",
        "expenseDate": "2026-07-05T18:00:00.000Z",
        "tiffin": "55.00",
        "lunch": "135.00",
        "dinner": "155.00",
        "tea": "30.00",
        "fine": "0.00",
        "extraCharges": "80.00",
        "startKm": "1830.00",
        "endKm": "2000.00",
        "notes": "Loading helper charge",
        "createdAt": "2026-03-10T18:00:00.000Z",
        "updatedAt": "2026-03-10T18:00:00.000Z"
      },
      {
        "id": "e0000000-0000-0000-0000-00000000000e",
        "poultryOrderId": 14,
        "poultryOrderCode": "PF002-100326-1",
        "driverName": "Suresh Patel",
        "driverId": 6,
        "vehicleId": 2,
        "registrationNumber": "KA-02-BB-2002",
        "expenseDate": "2026-07-06T19:00:00.000Z",
        "tiffin": "60.00",
        "lunch": "150.00",
        "dinner": "140.00",
        "tea": "40.00",
        "fine": "0.00",
        "extraCharges": "0.00",
        "startKm": "6070.00",
        "endKm": "6240.00",
        "notes": null,
        "createdAt": "2026-03-10T19:00:00.000Z",
        "updatedAt": "2026-03-10T19:00:00.000Z"
      }
    ]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('delivery_expenses', null, {});
  }
};
