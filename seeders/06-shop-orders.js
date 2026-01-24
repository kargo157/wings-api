'use strict';
const { v4: uuidv4 } = require('uuid');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        const shops = await queryInterface.sequelize.query(
            "SELECT id, code, name FROM shops LIMIT 1",
            { type: queryInterface.sequelize.QueryTypes.SELECT }
        );
        if (!shops.length) return;
        const shop = shops[0];

        const now = new Date();

        const orders = [
            {
                orderId: uuidv4(),
                orderCode: 'ORD-001',
                shopName: shop.name,
                shopCode: shop.code,
                status: 'Ordered',
                orderDate: now,
                shopId: shop.id,
                henQuantity: 50,
                createdAt: now,
                updatedAt: now
            },
            {
                orderId: uuidv4(),
                orderCode: 'ORD-002',
                shopName: shop.name,
                shopCode: shop.code,
                status: 'Delivered',
                orderDate: now,
                shopId: shop.id,
                henQuantity: 30,
                deliveredQuantity: 30,
                deliveredWeight: 45.5,
                createdAt: now,
                updatedAt: now
            }
        ];

        const existing = await queryInterface.sequelize.query(
            "SELECT \"orderId\" FROM shop_orders WHERE \"orderCode\" = 'ORD-001'",
            { type: queryInterface.sequelize.QueryTypes.SELECT }
        );

        if (existing.length === 0) {
            await queryInterface.bulkInsert('shop_orders', orders, {});
        }
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete('shop_orders', null, {});
    }
};
