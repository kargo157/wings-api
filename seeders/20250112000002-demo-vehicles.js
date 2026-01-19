'use strict';

/**
 * Seeder: Demo Vehicles
 * Creates initial demo vehicles for the fleet
 */

module.exports = {
    async up(queryInterface, Sequelize) {
        const now = new Date();

        await queryInterface.bulkInsert('vehicles', [
            {

                registrationNumber: 'TN-01-AB-1234',
                vehicleType: 'truck',
                make: 'Tata',
                model: 'LPT 1613',
                year: 2022,
                henCapacity: 5000,
                status: 'Active',
                createdAt: now,
                updatedAt: now
            },
            {

                registrationNumber: 'TN-02-CD-5678',
                vehicleType: 'pickup',
                make: 'Mahindra',
                model: 'Bolero Pickup',
                year: 2023,
                henCapacity: 2000,
                status: 'Active',
                createdAt: now,
                updatedAt: now
            },
            {

                registrationNumber: 'TN-03-EF-9012',
                vehicleType: 'van',
                make: 'Tata',
                model: 'Ace',
                year: 2021,
                henCapacity: 1500,
                status: 'Active',
                createdAt: now,
                updatedAt: now
            },
            {

                registrationNumber: 'TN-04-GH-3456',
                vehicleType: 'truck',
                make: 'Ashok Leyland',
                model: 'Partner',
                year: 2020,
                henCapacity: 3000,
                status: 'Maintenance',
                createdAt: now,
                updatedAt: now
            },
            {

                registrationNumber: 'TN-05-IJ-7890',
                vehicleType: 'pickup',
                make: 'Tata',
                model: 'Xenon',
                year: 2023,
                henCapacity: 1800,
                status: 'Active',
                createdAt: now,
                updatedAt: now
            }
        ], {});
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete('vehicles', {
            registrationNumber: {
                [Sequelize.Op.in]: ['TN-01-AB-1234', 'TN-02-CD-5678', 'TN-03-EF-9012', 'TN-04-GH-3456', 'TN-05-IJ-7890']
            }
        }, {});
    }
};
