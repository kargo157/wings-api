'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        const now = new Date();
        await queryInterface.bulkInsert('poultry_farms', [
            {
                code: 'PF-001',
                name: 'Green Valley Poultry',
                location: 'Palladam',
                owner: 'Kumar Swamy',
                pointOfContactName: 'Rajesh',
                pointOfContactPhone: '9888877777',
                status: 'Active',
                createdAt: now,
                updatedAt: now
            },
            {
                code: 'PF-002',
                name: 'Sri Sai Farms',
                location: 'Namakkal',
                owner: 'Srinivasan',
                pointOfContactName: 'Suresh',
                pointOfContactPhone: '9666655555',
                status: 'Active',
                createdAt: now,
                updatedAt: now
            }
        ]);
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete('poultry_farms', null, {});
    }
};
