'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        const now = new Date();
        await queryInterface.bulkInsert('vehicles', [
            {
                registrationNumber: 'TN-01-AB-1234',
                vehicleType: 'truck',
                make: 'Tata',
                model: 'Ace',
                year: 2023,
                henCapacity: 2000,
                status: 'Active',
                createdAt: now,
                updatedAt: now
            },
            {
                registrationNumber: 'TN-02-CD-5678',
                vehicleType: 'truck',
                make: 'Mahindra',
                model: 'Bolero Pickup',
                year: 2024,
                henCapacity: 1500,
                status: 'Active',
                createdAt: now,
                updatedAt: now
            },
            {
                registrationNumber: 'TN-03-EF-9012',
                vehicleType: 'van',
                make: 'Force',
                model: 'Traveller',
                year: 2023,
                henCapacity: 3000,
                status: 'Active',
                createdAt: now,
                updatedAt: now
            },
            {
                registrationNumber: 'TN-04-GH-3456',
                vehicleType: 'truck',
                make: 'Ashok Leyland',
                model: 'Dost',
                year: 2024,
                henCapacity: 2500,
                status: 'Active',
                createdAt: now,
                updatedAt: now
            },
            {
                registrationNumber: 'TN-05-IJ-7890',
                vehicleType: 'pickup',
                make: 'Tata',
                model: 'Xenon',
                year: 2023,
                henCapacity: 1000,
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
