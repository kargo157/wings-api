'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        const now = new Date();

        await queryInterface.bulkInsert('shop_orders', [
            {
                orderId: '05ba6d19-fc9d-4492-b536-e1dfb852be09',
                orderCode: 'SH001-1',
                poultryOrderCode: 'PF001-240226-1',
                shopName: 'Fresh Chicken Center',
                shopCode: 'SH001',
                status: 'Delivered',
                orderDate: new Date('2026-02-24T18:42:29.549Z'),
                scheduledDeliveryDate: new Date('2026-02-25T18:30:00.000Z'),
                assignedVehicleId: 1,
                driverId: null,
                deliveredAt: new Date('2026-02-24T18:44:47.270Z'),
                shopId: 1,
                amount: '9500.00',
                orderDetails: JSON.stringify([{ henType: 'BROILER', weightKg: 100 }]),
                createdAt: now,
                updatedAt: now,
                deletedAt: null,
            },
        ]);
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete('shop_orders', {
            orderId: ['05ba6d19-fc9d-4492-b536-e1dfb852be09'],
        });
    },
};
