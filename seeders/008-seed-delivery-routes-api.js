'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        const now = new Date();

        await queryInterface.bulkInsert('deliveries', [
            {
                id: '98ef75b4-4652-44c6-b13a-72d6f078e319',
                orderId: '05ba6d19-fc9d-4492-b536-e1dfb852be09',
                henDeliveries: JSON.stringify([{ henType: 'BROILER', quantity: 100, totalWeightKg: 100 }]),
                amountReceived: '5000.00',
                paymentMethod: 'cash',
                deliveryDate: new Date('2026-02-24T18:44:47.270Z'),
                status: 'Out For Delivery',
                createdAt: now,
                updatedAt: now,
            },
        ]);
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete('deliveries', {
            id: ['98ef75b4-4652-44c6-b13a-72d6f078e319'],
        });
    },
};
