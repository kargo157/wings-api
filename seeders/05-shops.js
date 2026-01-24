'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        const now = new Date();
        const shops = [
            {
                code: 'S001',
                name: 'Fresh Chicken Center',
                location: 'Anna Nagar',
                owner: 'Ali',
                phoneNumber: '9988776655',
                status: 'Active',
                discountPrice: 0,
                createdAt: now,
                updatedAt: now
            },
            {
                code: 'S002',
                name: 'Quality Meats',
                location: 'Adyar',
                owner: 'John',
                phoneNumber: '9988776656',
                status: 'Active',
                discountPrice: 0,
                createdAt: now,
                updatedAt: now
            }
        ];

        const existing = await queryInterface.sequelize.query(
            "SELECT id FROM shops WHERE code = 'S001'",
            { type: queryInterface.sequelize.QueryTypes.SELECT }
        );

        if (existing.length === 0) {
            await queryInterface.bulkInsert('shops', shops, {});
        }
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete('shops', null, {});
    }
};
