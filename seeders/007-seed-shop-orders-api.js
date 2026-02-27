'use strict';

const ORDER_IDS = Array.from({ length: 20 }).map((_, i) => `05ba6d19-fc9d-4492-b536-e1dfb852be${String(i + 1).padStart(2, '0')}`);

module.exports = {
    async up(queryInterface, Sequelize) {
        const shops = await queryInterface.sequelize.query(
            `SELECT id, code, name FROM shops ORDER BY code ASC LIMIT 10`,
            { type: Sequelize.QueryTypes.SELECT }
        );

        const users = await queryInterface.sequelize.query(
            `SELECT id, username FROM users WHERE username IN ('rajesh_driver','suresh_driver') ORDER BY id ASC`,
            { type: Sequelize.QueryTypes.SELECT }
        );
        const userMap = {};
        users.forEach(u => { userMap[u.username] = u.id; });

        const d1 = new Date('2026-01-01T10:00:00.000Z');
        const del1 = new Date('2026-01-01T14:00:00.000Z');
        const d2 = new Date('2026-01-05T10:00:00.000Z');
        const del2 = new Date('2026-01-05T14:00:00.000Z');
        const d3 = new Date('2026-02-10T10:00:00.000Z');
        const del3 = new Date('2026-02-10T14:00:00.000Z');
        const d4 = new Date('2026-02-15T10:00:00.000Z');
        const del4 = new Date('2026-02-15T14:00:00.000Z');

        const orders = [];
        // PO 1 (first 5 shop orders)
        for (let i = 0; i < 5; i++) {
            orders.push({
                orderId: ORDER_IDS[i],
                orderCode: `SH00${i + 1}-01`,
                poultryOrderCode: 'PF001-260101-1',
                shopId: shops[i].id,
                shopName: shops[i].name,
                shopCode: shops[i].code,
                status: 'Delivered',
                orderDate: d1,
                scheduledDeliveryDate: d1,
                assignedVehicleId: 1,
                driverId: userMap['rajesh_driver'] || null,
                deliveredAt: del1,
                amount: '10000.00',
                orderDetails: JSON.stringify([{ henType: 'BROILER', weightKg: 100 }]),
                createdAt: d1,
                updatedAt: d1,
                deletedAt: null
            });
        }
        // PO 2 (next 5 shop orders)
        for (let i = 5; i < 10; i++) {
            orders.push({
                orderId: ORDER_IDS[i],
                orderCode: `SH00${i + 1}-01`,
                poultryOrderCode: 'PF002-260105-2',
                shopId: shops[i].id,
                shopName: shops[i].name,
                shopCode: shops[i].code,
                status: 'Delivered',
                orderDate: d2,
                scheduledDeliveryDate: d2,
                assignedVehicleId: 2,
                driverId: userMap['suresh_driver'] || null,
                deliveredAt: del2,
                amount: '10000.00',
                orderDetails: JSON.stringify([{ henType: 'BROILER', weightKg: 100 }]),
                createdAt: d2,
                updatedAt: d2,
                deletedAt: null
            });
        }

        // PO 3 (first 5 shops again)
        for (let i = 0; i < 5; i++) {
            orders.push({
                orderId: ORDER_IDS[i + 10],
                orderCode: `SH00${i + 1}-02`,
                poultryOrderCode: 'PF003-260210-3',
                shopId: shops[i].id,
                shopName: shops[i].name,
                shopCode: shops[i].code,
                status: 'Delivered',
                orderDate: d3,
                scheduledDeliveryDate: d3,
                assignedVehicleId: 1,
                driverId: userMap['rajesh_driver'] || null,
                deliveredAt: del3,
                amount: '12000.00',
                orderDetails: JSON.stringify([{ henType: 'BROILER', weightKg: 120 }]),
                createdAt: d3,
                updatedAt: d3,
                deletedAt: null
            });
        }

        // PO 4 (next 5 shops again)
        for (let i = 5; i < 10; i++) {
            orders.push({
                orderId: ORDER_IDS[i + 10],
                orderCode: `SH00${i + 1}-02`,
                poultryOrderCode: 'PF004-260215-4',
                shopId: shops[i].id,
                shopName: shops[i].name,
                shopCode: shops[i].code,
                status: 'Delivered',
                orderDate: d4,
                scheduledDeliveryDate: d4,
                assignedVehicleId: 2,
                driverId: userMap['suresh_driver'] || null,
                deliveredAt: del4,
                amount: '12000.00',
                orderDetails: JSON.stringify([{ henType: 'BROILER', weightKg: 120 }]),
                createdAt: d4,
                updatedAt: d4,
                deletedAt: null
            });
        }

        await queryInterface.bulkInsert('shop_orders', orders);
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete('shop_orders', { orderId: ORDER_IDS });
    }
};
