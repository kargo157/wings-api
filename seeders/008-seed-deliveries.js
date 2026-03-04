'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('deliveries', null, {});
    await queryInterface.bulkInsert('deliveries', [
      {
        "id": "d10ad35f-4186-439e-88a5-584c10f883c1",
        "orderId": "b10cb37e-a19c-4168-befe-3dd85cccd9d1",
        "henDeliveries": "[{\"henType\":\"BROILER\",\"quantity\":100,\"totalWeightKg\":100}]",
        "deliveryDate": "2026-03-01T14:00:00.000Z",
        "status": "Out For Delivery",
        "createdAt": "2026-03-01T14:00:00.000Z",
        "updatedAt": "2026-03-01T14:00:00.000Z"
      },
      {
        "id": "d10ad35f-4186-439e-88a5-584c10f883c2",
        "orderId": "b10cb37e-a19c-4168-befe-3dd85cccd9d2",
        "henDeliveries": "[{\"henType\":\"BROILER\",\"quantity\":150,\"totalWeightKg\":150}]",
        "deliveryDate": "2026-03-01T15:00:00.000Z",
        "status": "Out For Delivery",
        "createdAt": "2026-03-01T15:00:00.000Z",
        "updatedAt": "2026-03-01T15:00:00.000Z"
      },
      {
        "id": "d10ad35f-4186-439e-88a5-584c10f883c3",
        "orderId": "b10cb37e-a19c-4168-befe-3dd85cccd9d3",
        "henDeliveries": "[{\"henType\":\"BROILER\",\"quantity\":200,\"totalWeightKg\":200}]",
        "deliveryDate": "2026-03-02T14:00:00.000Z",
        "status": "Out For Delivery",
        "createdAt": "2026-03-02T14:00:00.000Z",
        "updatedAt": "2026-03-02T14:00:00.000Z"
      },
      {
        "id": "d10ad35f-4186-439e-88a5-584c10f883c4",
        "orderId": "b10cb37e-a19c-4168-befe-3dd85cccd9d4",
        "henDeliveries": "[{\"henType\":\"BROILER\",\"quantity\":120,\"totalWeightKg\":120}]",
        "deliveryDate": "2026-03-03T14:00:00.000Z",
        "status": "Out For Delivery",
        "createdAt": "2026-03-03T14:00:00.000Z",
        "updatedAt": "2026-03-03T14:00:00.000Z"
      },
      {
        "id": "d10ad35f-4186-439e-88a5-584c10f883c5",
        "orderId": "b10cb37e-a19c-4168-befe-3dd85cccd9d5",
        "henDeliveries": "[{\"henType\":\"BROILER\",\"quantity\":300,\"totalWeightKg\":300}]",
        "deliveryDate": "2026-03-04T14:00:00.000Z",
        "status": "Out For Delivery",
        "createdAt": "2026-03-04T14:00:00.000Z",
        "updatedAt": "2026-03-04T14:00:00.000Z"
      },
      {
        "id": "d10ad35f-4186-439e-88a5-584c10f883c6",
        "orderId": "b10cb37e-a19c-4168-befe-3dd85cccd9d6",
        "henDeliveries": "[{\"henType\":\"BROILER\",\"quantity\":250,\"totalWeightKg\":250}]",
        "deliveryDate": "2026-03-05T14:00:00.000Z",
        "status": "Out For Delivery",
        "createdAt": "2026-03-05T14:00:00.000Z",
        "updatedAt": "2026-03-05T14:00:00.000Z"
      }
    ]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('deliveries', null, {});
  }
};
