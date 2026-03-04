'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('shop_orders', null, {});
    await queryInterface.bulkInsert('shop_orders', [
      {
        "orderId": "b10cb37e-a19c-4168-befe-3dd85cccd9d1",
        "orderCode": "SH001-1",
        "poultryOrderCode": "PF001-010326-1",
        "shopName": "Fresh Chicken Center",
        "shopCode": "SH001",
        "status": "Delivered",
        "orderDate": "2026-03-01T09:00:00.000Z",
        "scheduledDeliveryDate": "2026-03-01T12:00:00.000Z",
        "assignedVehicleId": 1,
        "driverId": 5,
        "deliveredAt": "2026-03-01T14:00:00.000Z",
        "shopId": 1,
        "amount": "10000.00",
        "orderDetails": "[{\"henType\":\"BROILER\",\"birdCount\":100,\"weightKg\":100}]",
        "createdAt": "2026-03-01T09:00:00.000Z",
        "updatedAt": "2026-03-01T14:00:00.000Z",
        "deletedAt": null
      },
      {
        "orderId": "b10cb37e-a19c-4168-befe-3dd85cccd9d2",
        "orderCode": "SH002-1",
        "poultryOrderCode": "PF002-010326-1",
        "shopName": "City Poultry Mart",
        "shopCode": "SH002",
        "status": "Delivered",
        "orderDate": "2026-03-01T09:30:00.000Z",
        "scheduledDeliveryDate": "2026-03-01T13:00:00.000Z",
        "assignedVehicleId": 2,
        "driverId": 6,
        "deliveredAt": "2026-03-01T15:00:00.000Z",
        "shopId": 2,
        "amount": "14250.00",
        "orderDetails": "[{\"henType\":\"BROILER\",\"birdCount\":150,\"weightKg\":150}]",
        "createdAt": "2026-03-01T09:30:00.000Z",
        "updatedAt": "2026-03-01T15:00:00.000Z",
        "deletedAt": null
      },
      {
        "orderId": "b10cb37e-a19c-4168-befe-3dd85cccd9d3",
        "orderCode": "SH003-1",
        "poultryOrderCode": "PF001-020326-1",
        "shopName": "Royal Chicken Shop",
        "shopCode": "SH003",
        "status": "Delivered",
        "orderDate": "2026-03-02T09:00:00.000Z",
        "scheduledDeliveryDate": "2026-03-02T12:00:00.000Z",
        "assignedVehicleId": 1,
        "driverId": 5,
        "deliveredAt": "2026-03-02T14:00:00.000Z",
        "shopId": 3,
        "amount": "20400.00",
        "orderDetails": "[{\"henType\":\"BROILER\",\"birdCount\":200,\"weightKg\":200}]",
        "createdAt": "2026-03-02T09:00:00.000Z",
        "updatedAt": "2026-03-02T14:00:00.000Z",
        "deletedAt": null
      },
      {
        "orderId": "b10cb37e-a19c-4168-befe-3dd85cccd9d4",
        "orderCode": "SH004-1",
        "poultryOrderCode": "PF002-030326-1",
        "shopName": "Golden Hen Store",
        "shopCode": "SH004",
        "status": "Delivered",
        "orderDate": "2026-03-03T09:00:00.000Z",
        "scheduledDeliveryDate": "2026-03-03T12:00:00.000Z",
        "assignedVehicleId": 2,
        "driverId": 6,
        "deliveredAt": "2026-03-03T14:00:00.000Z",
        "shopId": 4,
        "amount": "11760.00",
        "orderDetails": "[{\"henType\":\"BROILER\",\"birdCount\":120,\"weightKg\":120}]",
        "createdAt": "2026-03-03T09:00:00.000Z",
        "updatedAt": "2026-03-03T14:00:00.000Z",
        "deletedAt": null
      },
      {
        "orderId": "b10cb37e-a19c-4168-befe-3dd85cccd9d5",
        "orderCode": "SH005-1",
        "poultryOrderCode": "PF001-040326-1",
        "shopName": "Farm Fresh Poultry",
        "shopCode": "SH005",
        "status": "Delivered",
        "orderDate": "2026-03-04T09:00:00.000Z",
        "scheduledDeliveryDate": "2026-03-04T12:00:00.000Z",
        "assignedVehicleId": 3,
        "driverId": 7,
        "deliveredAt": "2026-03-04T14:00:00.000Z",
        "shopId": 5,
        "amount": "31500.00",
        "orderDetails": "[{\"henType\":\"BROILER\",\"birdCount\":300,\"weightKg\":300}]",
        "createdAt": "2026-03-04T09:00:00.000Z",
        "updatedAt": "2026-03-04T14:00:00.000Z",
        "deletedAt": null
      },
      {
        "orderId": "b10cb37e-a19c-4168-befe-3dd85cccd9d6",
        "orderCode": "SH001-2",
        "poultryOrderCode": "PF002-050326-1",
        "shopName": "Fresh Chicken Center",
        "shopCode": "SH001",
        "status": "Delivered",
        "orderDate": "2026-03-05T09:00:00.000Z",
        "scheduledDeliveryDate": "2026-03-05T12:00:00.000Z",
        "assignedVehicleId": 4,
        "driverId": 8,
        "deliveredAt": "2026-03-05T14:00:00.000Z",
        "shopId": 1,
        "amount": "24250.00",
        "orderDetails": "[{\"henType\":\"BROILER\",\"birdCount\":250,\"weightKg\":250}]",
        "createdAt": "2026-03-05T09:00:00.000Z",
        "updatedAt": "2026-03-05T14:00:00.000Z",
        "deletedAt": null
      }
    ]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('shop_orders', null, {});
  }
};
