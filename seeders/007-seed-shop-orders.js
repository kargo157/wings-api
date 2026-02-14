'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.bulkInsert('shop_orders', [
            {
                orderId: "eeda474f-f538-4357-aa33-32af572b5855",
                orderCode: "SH-002-1",
                poultryOrderCode: "PF-001-100226-1",
                shopName: "Golden Poultry Shop",
                shopCode: "SH-002",
                status: "Ordered",
                orderDate: "2026-02-10T18:42:56.268Z",
                scheduledDeliveryDate: "2026-02-10T18:30:00.000Z",
                assignedVehicleId: 1,
                shopId: 2,
                amount: 5000.00,
                orderDetails: JSON.stringify([
                    {
                        "henType": "BROILER",
                        "birdCount": 50,
                        "weightKg": 50
                    }
                ]),
                createdAt: new Date(),
                updatedAt: new Date()
            },
            {
                orderId: "5aa48676-813e-4df1-a626-74caecb6b1be",
                orderCode: "SH-001-1",
                poultryOrderCode: "PF-001-100226-1",
                shopName: "Fresh Chicken Center",
                shopCode: "SH-001",
                status: "Ordered",
                orderDate: "2026-02-10T18:42:38.667Z",
                scheduledDeliveryDate: "2026-02-10T18:30:00.000Z",
                assignedVehicleId: 1,
                shopId: 1,
                amount: 4000.00,
                orderDetails: JSON.stringify([
                    {
                        "henType": "BROILER",
                        "birdCount": 50,
                        "weightKg": 50
                    }
                ]),
                createdAt: new Date(),
                updatedAt: new Date()
            }
        ]);
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete('shop_orders', null, {});
    }
};
