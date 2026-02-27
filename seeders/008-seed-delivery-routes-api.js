'use strict';

const ORDER_IDS = Array.from({ length: 20 }).map((_, i) => `05ba6d19-fc9d-4492-b536-e1dfb852be${String(i + 1).padStart(2, '0')}`);
const DELIVERY_IDS = ORDER_IDS.map((_, i) => `98ef75b4-4652-44c6-b13a-72d6f078e3${String(i + 1).padStart(2, '0')}`);

module.exports = {
    async up(queryInterface, Sequelize) {
        const del1 = new Date('2026-01-01T14:00:00.000Z');
        const del2 = new Date('2026-01-05T14:00:00.000Z');
        const del3 = new Date('2026-02-10T14:00:00.000Z');
        const del4 = new Date('2026-02-15T14:00:00.000Z');

        const deliveries = [];
        for (let i = 0; i < 20; i++) {
            let date, qty;
            if (i < 5) { date = del1; qty = 100; }
            else if (i < 10) { date = del2; qty = 100; }
            else if (i < 15) { date = del3; qty = 120; }
            else { date = del4; qty = 120; }

            deliveries.push({
                id: DELIVERY_IDS[i],
                orderId: ORDER_IDS[i],
                henDeliveries: JSON.stringify([{ henType: 'BROILER', quantity: qty, totalWeightKg: qty }]),
                deliveryDate: date,
                status: 'Delivered',
                createdAt: date,
                updatedAt: date,
            });
        }
        await queryInterface.bulkInsert('deliveries', deliveries);
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete('deliveries', { id: DELIVERY_IDS });
    }
};
