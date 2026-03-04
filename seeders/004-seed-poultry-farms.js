'use strict';

// Seed 004 — Poultry Farms (2)

module.exports = {
    async up(queryInterface, Sequelize) {
        const now = new Date();
        await queryInterface.bulkInsert('poultry_farms', [
            {
                code: 'PF001',
                name: 'Green Valley Poultry Farm',
                location: 'Kengeri, Bangalore Rural',
                owner: 'Ramesh Gowda',
                pointOfContactName: 'Suresh Kumar',
                pointOfContactPhone: '9200000001',
                phone: '9200000002',
                status: 'Active',
                createdAt: now,
                updatedAt: now
            },
            {
                code: 'PF002',
                name: 'Sunrise Hen Farm',
                location: 'Nelamangala, Bangalore',
                owner: 'Lakshmi Devi',
                pointOfContactName: 'Venkatesh',
                pointOfContactPhone: '9200000003',
                phone: '9200000004',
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
