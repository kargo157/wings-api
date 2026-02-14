'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        const now = new Date();
        await queryInterface.bulkInsert('vehicles', [
            {
                registrationNumber: 'TN-01-AB-1234',
                vehicleType: 'truck',
                make: 'Tata',
                model: 'Intra V30',
                year: 2023,
                henCapacity: 3000,
                status: 'Active',
                createdAt: now,
                updatedAt: now
            },
            {
                registrationNumber: 'TN-01-CD-5678',
                vehicleType: 'pickup',
                make: 'Mahindra',
                model: 'Bolero',
                year: 2024,
                henCapacity: 1500,
                status: 'Active',
                createdAt: now,
                updatedAt: now
            }
        ]);
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete('vehicles', null, {});
    }
};
