'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        const now = new Date();
        await queryInterface.bulkInsert('hen_types', [
            {
                code: 'BROILER',
                name: 'Broiler Chicken',
                description: 'Standard meat poultry',
                createdAt: now,
                updatedAt: now
            },
            {
                code: 'LAYER',
                name: 'Layer Chicken',
                description: 'Egg laying poultry',
                createdAt: now,
                updatedAt: now
            },
            {
                code: 'COUNTRY',
                name: 'Country Chicken',
                description: 'Indigenous breed',
                createdAt: now,
                updatedAt: now
            }
        ]);
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete('hen_types', null, {});
    }
};
