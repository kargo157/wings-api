'use strict';

/**
 * Deliveries seed — one delivery record per shop order (35 total)
 * delivery id UUIDs follow pattern: b0000000-0000-0000-0000-{seq 01-23}
 * matching orderId to shop_orders UUIDs (a0000000-0000-0000-...)
 * All status: "Delivered"
 *
 * @type {import('sequelize-cli').Migration}
 */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('deliveries', null, {});
    await queryInterface.bulkInsert('deliveries', [

      // ── March 4 ────────────────────────────────────────────────────
      {
        "id": "b0000000-0000-0000-0000-000000000001",
        "orderId": "a0000000-0000-0000-0000-000000000001",
        "henDeliveries": "[{\"henType\":\"BROILER\",\"quantity\":50,\"totalWeightKg\":50}]",
        "deliveryDate": "2026-03-04T14:00:00.000Z",
        "status": "Delivered",
        "createdAt": "2026-07-03T14:00:00.000Z",
        "updatedAt": "2026-03-04T14:00:00.000Z"
      },
      {
        "id": "b0000000-0000-0000-0000-000000000002",
        "orderId": "a0000000-0000-0000-0000-000000000002",
        "henDeliveries": "[{\"henType\":\"BROILER\",\"quantity\":50,\"totalWeightKg\":50}]",
        "deliveryDate": "2026-03-04T14:20:00.000Z",
        "status": "Delivered",
        "createdAt": "2026-07-04T15:20:00.000Z",
        "updatedAt": "2026-03-04T14:20:00.000Z"
      },
      {
        "id": "b0000000-0000-0000-0000-000000000003",
        "orderId": "a0000000-0000-0000-0000-000000000003",
        "henDeliveries": "[{\"henType\":\"BROILER\",\"quantity\":50,\"totalWeightKg\":50}]",
        "deliveryDate": "2026-03-04T14:40:00.000Z",
        "status": "Delivered",
        "createdAt": "2026-07-05T16:40:00.000Z",
        "updatedAt": "2026-03-04T14:40:00.000Z"
      },
      {
        "id": "b0000000-0000-0000-0000-000000000004",
        "orderId": "a0000000-0000-0000-0000-000000000004",
        "henDeliveries": "[{\"henType\":\"BROILER\",\"quantity\":60,\"totalWeightKg\":60}]",
        "deliveryDate": "2026-03-04T15:00:00.000Z",
        "status": "Delivered",
        "createdAt": "2026-07-06T15:00:00.000Z",
        "updatedAt": "2026-03-04T15:00:00.000Z"
      },
      {
        "id": "b0000000-0000-0000-0000-000000000005",
        "orderId": "a0000000-0000-0000-0000-000000000005",
        "henDeliveries": "[{\"henType\":\"BROILER\",\"quantity\":60,\"totalWeightKg\":60}]",
        "deliveryDate": "2026-03-04T15:20:00.000Z",
        "status": "Delivered",
        "createdAt": "2026-07-07T15:00:00.000Z",
        "updatedAt": "2026-03-04T15:20:00.000Z"
      },

      // ── March 5 ────────────────────────────────────────────────────
      {
        "id": "b0000000-0000-0000-0000-000000000006",
        "orderId": "a0000000-0000-0000-0000-000000000006",
        "henDeliveries": "[{\"henType\":\"BROILER\",\"quantity\":60,\"totalWeightKg\":60}]",
        "deliveryDate": "2026-03-05T14:00:00.000Z",
        "status": "Delivered",
        "createdAt": "2026-07-03T16:20:00.000Z",
        "updatedAt": "2026-03-05T14:00:00.000Z"
      },
      {
        "id": "b0000000-0000-0000-0000-000000000007",
        "orderId": "a0000000-0000-0000-0000-000000000007",
        "henDeliveries": "[{\"henType\":\"BROILER\",\"quantity\":60,\"totalWeightKg\":60}]",
        "deliveryDate": "2026-03-05T14:20:00.000Z",
        "status": "Delivered",
        "createdAt": "2026-07-04T14:40:00.000Z",
        "updatedAt": "2026-03-05T14:20:00.000Z"
      },
      {
        "id": "b0000000-0000-0000-0000-000000000008",
        "orderId": "a0000000-0000-0000-0000-000000000008",
        "henDeliveries": "[{\"henType\":\"BROILER\",\"quantity\":60,\"totalWeightKg\":60}]",
        "deliveryDate": "2026-03-05T14:40:00.000Z",
        "status": "Delivered",
        "createdAt": "2026-07-05T16:00:00.000Z",
        "updatedAt": "2026-03-05T14:40:00.000Z"
      },
      {
        "id": "b0000000-0000-0000-0000-000000000009",
        "orderId": "a0000000-0000-0000-0000-000000000009",
        "henDeliveries": "[{\"henType\":\"BROILER\",\"quantity\":100,\"totalWeightKg\":100}]",
        "deliveryDate": "2026-03-05T15:00:00.000Z",
        "status": "Delivered",
        "createdAt": "2026-07-06T16:00:00.000Z",
        "updatedAt": "2026-03-05T15:00:00.000Z"
      },
      {
        "id": "b0000000-0000-0000-0000-00000000000a",
        "orderId": "a0000000-0000-0000-0000-00000000000a",
        "henDeliveries": "[{\"henType\":\"BROILER\",\"quantity\":100,\"totalWeightKg\":100}]",
        "deliveryDate": "2026-03-05T15:20:00.000Z",
        "status": "Delivered",
        "createdAt": "2026-07-07T14:20:00.000Z",
        "updatedAt": "2026-03-05T15:20:00.000Z"
      },

      // ── March 6 ────────────────────────────────────────────────────
      {
        "id": "b0000000-0000-0000-0000-00000000000b",
        "orderId": "a0000000-0000-0000-0000-00000000000b",
        "henDeliveries": "[{\"henType\":\"BROILER\",\"quantity\":80,\"totalWeightKg\":80}]",
        "deliveryDate": "2026-03-06T14:00:00.000Z",
        "status": "Delivered",
        "createdAt": "2026-07-03T15:40:00.000Z",
        "updatedAt": "2026-03-06T14:00:00.000Z"
      },
      {
        "id": "b0000000-0000-0000-0000-00000000000c",
        "orderId": "a0000000-0000-0000-0000-00000000000c",
        "henDeliveries": "[{\"henType\":\"BROILER\",\"quantity\":80,\"totalWeightKg\":80}]",
        "deliveryDate": "2026-03-06T14:20:00.000Z",
        "status": "Delivered",
        "createdAt": "2026-07-04T17:00:00.000Z",
        "updatedAt": "2026-03-06T14:20:00.000Z"
      },
      {
        "id": "b0000000-0000-0000-0000-00000000000d",
        "orderId": "a0000000-0000-0000-0000-00000000000d",
        "henDeliveries": "[{\"henType\":\"BROILER\",\"quantity\":80,\"totalWeightKg\":80}]",
        "deliveryDate": "2026-03-06T14:40:00.000Z",
        "status": "Delivered",
        "createdAt": "2026-07-05T14:00:00.000Z",
        "updatedAt": "2026-03-06T14:40:00.000Z"
      },
      {
        "id": "b0000000-0000-0000-0000-00000000000e",
        "orderId": "a0000000-0000-0000-0000-00000000000e",
        "henDeliveries": "[{\"henType\":\"BROILER\",\"quantity\":80,\"totalWeightKg\":80}]",
        "deliveryDate": "2026-03-06T15:00:00.000Z",
        "status": "Delivered",
        "createdAt": "2026-07-06T15:20:00.000Z",
        "updatedAt": "2026-03-06T15:00:00.000Z"
      },
      {
        "id": "b0000000-0000-0000-0000-00000000000f",
        "orderId": "a0000000-0000-0000-0000-00000000000f",
        "henDeliveries": "[{\"henType\":\"BROILER\",\"quantity\":80,\"totalWeightKg\":80}]",
        "deliveryDate": "2026-03-06T15:20:00.000Z",
        "status": "Delivered",
        "createdAt": "2026-07-07T16:40:00.000Z",
        "updatedAt": "2026-03-06T15:20:00.000Z"
      },

      // ── March 7 ────────────────────────────────────────────────────
      {
        "id": "b0000000-0000-0000-0000-000000000010",
        "orderId": "a0000000-0000-0000-0000-000000000010",
        "henDeliveries": "[{\"henType\":\"BROILER\",\"quantity\":100,\"totalWeightKg\":100}]",
        "deliveryDate": "2026-03-07T14:00:00.000Z",
        "status": "Delivered",
        "createdAt": "2026-07-03T15:00:00.000Z",
        "updatedAt": "2026-03-07T14:00:00.000Z"
      },
      {
        "id": "b0000000-0000-0000-0000-000000000011",
        "orderId": "a0000000-0000-0000-0000-000000000011",
        "henDeliveries": "[{\"henType\":\"BROILER\",\"quantity\":100,\"totalWeightKg\":100}]",
        "deliveryDate": "2026-03-07T14:20:00.000Z",
        "status": "Delivered",
        "createdAt": "2026-07-04T15:00:00.000Z",
        "updatedAt": "2026-03-07T14:20:00.000Z"
      },
      {
        "id": "b0000000-0000-0000-0000-000000000012",
        "orderId": "a0000000-0000-0000-0000-000000000012",
        "henDeliveries": "[{\"henType\":\"BROILER\",\"quantity\":100,\"totalWeightKg\":100}]",
        "deliveryDate": "2026-03-07T14:40:00.000Z",
        "status": "Delivered",
        "createdAt": "2026-07-05T16:20:00.000Z",
        "updatedAt": "2026-03-07T14:40:00.000Z"
      },
      {
        "id": "b0000000-0000-0000-0000-000000000013",
        "orderId": "a0000000-0000-0000-0000-000000000013",
        "henDeliveries": "[{\"henType\":\"BROILER\",\"quantity\":100,\"totalWeightKg\":100}]",
        "deliveryDate": "2026-03-07T15:00:00.000Z",
        "status": "Delivered",
        "createdAt": "2026-07-06T14:40:00.000Z",
        "updatedAt": "2026-03-07T15:00:00.000Z"
      },
      {
        "id": "b0000000-0000-0000-0000-000000000014",
        "orderId": "a0000000-0000-0000-0000-000000000014",
        "henDeliveries": "[{\"henType\":\"BROILER\",\"quantity\":100,\"totalWeightKg\":100}]",
        "deliveryDate": "2026-03-07T15:20:00.000Z",
        "status": "Delivered",
        "createdAt": "2026-07-07T16:00:00.000Z",
        "updatedAt": "2026-03-07T15:20:00.000Z"
      },

      // ── March 8 ────────────────────────────────────────────────────
      {
        "id": "b0000000-0000-0000-0000-000000000015",
        "orderId": "a0000000-0000-0000-0000-000000000015",
        "henDeliveries": "[{\"henType\":\"BROILER\",\"quantity\":70,\"totalWeightKg\":70}]",
        "deliveryDate": "2026-03-08T14:00:00.000Z",
        "status": "Delivered",
        "createdAt": "2026-07-03T16:00:00.000Z",
        "updatedAt": "2026-03-08T14:00:00.000Z"
      },
      {
        "id": "b0000000-0000-0000-0000-000000000016",
        "orderId": "a0000000-0000-0000-0000-000000000016",
        "henDeliveries": "[{\"henType\":\"BROILER\",\"quantity\":70,\"totalWeightKg\":70}]",
        "deliveryDate": "2026-03-08T14:20:00.000Z",
        "status": "Delivered",
        "createdAt": "2026-07-04T14:20:00.000Z",
        "updatedAt": "2026-03-08T14:20:00.000Z"
      },
      {
        "id": "b0000000-0000-0000-0000-000000000017",
        "orderId": "a0000000-0000-0000-0000-000000000017",
        "henDeliveries": "[{\"henType\":\"BROILER\",\"quantity\":70,\"totalWeightKg\":70}]",
        "deliveryDate": "2026-03-08T14:40:00.000Z",
        "status": "Delivered",
        "createdAt": "2026-07-05T15:40:00.000Z",
        "updatedAt": "2026-03-08T14:40:00.000Z"
      },
      {
        "id": "b0000000-0000-0000-0000-000000000018",
        "orderId": "a0000000-0000-0000-0000-000000000018",
        "henDeliveries": "[{\"henType\":\"BROILER\",\"quantity\":90,\"totalWeightKg\":90}]",
        "deliveryDate": "2026-03-08T15:00:00.000Z",
        "status": "Delivered",
        "createdAt": "2026-07-06T17:00:00.000Z",
        "updatedAt": "2026-03-08T15:00:00.000Z"
      },
      {
        "id": "b0000000-0000-0000-0000-000000000019",
        "orderId": "a0000000-0000-0000-0000-000000000019",
        "henDeliveries": "[{\"henType\":\"BROILER\",\"quantity\":90,\"totalWeightKg\":90}]",
        "deliveryDate": "2026-03-08T15:20:00.000Z",
        "status": "Delivered",
        "createdAt": "2026-07-07T14:00:00.000Z",
        "updatedAt": "2026-03-08T15:20:00.000Z"
      },

      // ── March 9 ────────────────────────────────────────────────────
      {
        "id": "b0000000-0000-0000-0000-00000000001a",
        "orderId": "a0000000-0000-0000-0000-00000000001a",
        "henDeliveries": "[{\"henType\":\"BROILER\",\"quantity\":90,\"totalWeightKg\":90}]",
        "deliveryDate": "2026-03-09T14:00:00.000Z",
        "status": "Delivered",
        "createdAt": "2026-07-03T15:20:00.000Z",
        "updatedAt": "2026-03-09T14:00:00.000Z"
      },
      {
        "id": "b0000000-0000-0000-0000-00000000001b",
        "orderId": "a0000000-0000-0000-0000-00000000001b",
        "henDeliveries": "[{\"henType\":\"BROILER\",\"quantity\":90,\"totalWeightKg\":90}]",
        "deliveryDate": "2026-03-09T14:20:00.000Z",
        "status": "Delivered",
        "createdAt": "2026-07-04T16:40:00.000Z",
        "updatedAt": "2026-03-09T14:20:00.000Z"
      },
      {
        "id": "b0000000-0000-0000-0000-00000000001c",
        "orderId": "a0000000-0000-0000-0000-00000000001c",
        "henDeliveries": "[{\"henType\":\"BROILER\",\"quantity\":90,\"totalWeightKg\":90}]",
        "deliveryDate": "2026-03-09T14:40:00.000Z",
        "status": "Delivered",
        "createdAt": "2026-07-05T15:00:00.000Z",
        "updatedAt": "2026-03-09T14:40:00.000Z"
      },
      {
        "id": "b0000000-0000-0000-0000-00000000001d",
        "orderId": "a0000000-0000-0000-0000-00000000001d",
        "henDeliveries": "[{\"henType\":\"BROILER\",\"quantity\":75,\"totalWeightKg\":75}]",
        "deliveryDate": "2026-03-09T15:00:00.000Z",
        "status": "Delivered",
        "createdAt": "2026-07-06T15:00:00.000Z",
        "updatedAt": "2026-03-09T15:00:00.000Z"
      },
      {
        "id": "b0000000-0000-0000-0000-00000000001e",
        "orderId": "a0000000-0000-0000-0000-00000000001e",
        "henDeliveries": "[{\"henType\":\"BROILER\",\"quantity\":75,\"totalWeightKg\":75}]",
        "deliveryDate": "2026-03-09T15:20:00.000Z",
        "status": "Delivered",
        "createdAt": "2026-07-07T16:20:00.000Z",
        "updatedAt": "2026-03-09T15:20:00.000Z"
      },

      // ── March 10 ───────────────────────────────────────────────────
      {
        "id": "b0000000-0000-0000-0000-00000000001f",
        "orderId": "a0000000-0000-0000-0000-00000000001f",
        "henDeliveries": "[{\"henType\":\"BROILER\",\"quantity\":100,\"totalWeightKg\":100}]",
        "deliveryDate": "2026-03-10T14:00:00.000Z",
        "status": "Delivered",
        "createdAt": "2026-07-03T14:40:00.000Z",
        "updatedAt": "2026-03-10T14:00:00.000Z"
      },
      {
        "id": "b0000000-0000-0000-0000-000000000020",
        "orderId": "a0000000-0000-0000-0000-000000000020",
        "henDeliveries": "[{\"henType\":\"BROILER\",\"quantity\":100,\"totalWeightKg\":100}]",
        "deliveryDate": "2026-03-10T14:20:00.000Z",
        "status": "Delivered",
        "createdAt": "2026-07-04T16:00:00.000Z",
        "updatedAt": "2026-03-10T14:20:00.000Z"
      },
      {
        "id": "b0000000-0000-0000-0000-000000000021",
        "orderId": "a0000000-0000-0000-0000-000000000021",
        "henDeliveries": "[{\"henType\":\"BROILER\",\"quantity\":100,\"totalWeightKg\":100}]",
        "deliveryDate": "2026-03-10T14:40:00.000Z",
        "status": "Delivered",
        "createdAt": "2026-07-05T16:00:00.000Z",
        "updatedAt": "2026-03-10T14:40:00.000Z"
      },
      {
        "id": "b0000000-0000-0000-0000-000000000022",
        "orderId": "a0000000-0000-0000-0000-000000000022",
        "henDeliveries": "[{\"henType\":\"BROILER\",\"quantity\":110,\"totalWeightKg\":110}]",
        "deliveryDate": "2026-03-10T15:00:00.000Z",
        "status": "Delivered",
        "createdAt": "2026-07-06T14:20:00.000Z",
        "updatedAt": "2026-03-10T15:00:00.000Z"
      },
      {
        "id": "b0000000-0000-0000-0000-000000000023",
        "orderId": "a0000000-0000-0000-0000-000000000023",
        "henDeliveries": "[{\"henType\":\"BROILER\",\"quantity\":110,\"totalWeightKg\":110}]",
        "deliveryDate": "2026-03-10T15:20:00.000Z",
        "status": "Delivered",
        "createdAt": "2026-07-07T15:40:00.000Z",
        "updatedAt": "2026-03-10T15:20:00.000Z"
      }
    ]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('deliveries', null, {});
  }
};
