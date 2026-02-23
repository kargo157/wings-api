'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        const now = new Date();
        await queryInterface.bulkInsert('hen_types', [
            {
                code: 'BROILER',
                name: 'Broiler Chicken',
                description: 'Meat-type poultry bred for fast growth',
                createdAt: now,
                updatedAt: now
            },
            {
                code: 'LAYER',
                name: 'Layer Chicken',
                description: 'Egg-laying poultry breed',
                createdAt: now,
                updatedAt: now
            },
            {
                code: 'COUNTRY',
                name: 'Country Chicken',
                description: 'Free-range indigenous breed',
                createdAt: now,
                updatedAt: now
            }
        ]);
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete('hen_types', null, {});
    }
};
