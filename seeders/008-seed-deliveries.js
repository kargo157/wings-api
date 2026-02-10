'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.bulkInsert('deliveries', [
            {
                id: "497f9afc-0c0f-4b82-878d-99d6820fd91c",
                orderId: "eeda474f-f538-4357-aa33-32af572b5855",
                henDeliveries: JSON.stringify([
                    {
                        "henType": "BROILER",
                        "quantity": 50,
                        "totalWeightKg": 50
                    }
                ]),
                amountReceived: 5000.00,
                paymentMethod: "cash",
                deliveryDate: "2026-02-10T18:43:31.304Z",
                status: "Completed",
                createdAt: new Date(),
                updatedAt: new Date()
            },
            {
                id: "c4b81cea-5633-45d9-a5a9-c3b3e9c68a19",
                orderId: "5aa48676-813e-4df1-a626-74caecb6b1be",
                henDeliveries: JSON.stringify([
                    {
                        "henType": "BROILER",
                        "quantity": 50,
                        "totalWeightKg": 40
                    }
                ]),
                amountReceived: 4000.00,
                paymentMethod: "cash",
                deliveryDate: "2026-02-10T18:43:12.463Z",
                status: "Completed",
                createdAt: new Date(),
                updatedAt: new Date()
            }
        ]);
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete('deliveries', null, {});
    }
};
