'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        const now = new Date();
        const vehicles = [
            {
                registrationNumber: 'TN-01-AB-1234',
                vehicleType: 'pickup',
                make: 'Mahindra',
                model: 'Bolero',
                year: 2022,
                henCapacity: 500,
                status: 'Active',
                createdAt: now,
                updatedAt: now
            },
            {
                registrationNumber: 'TN-02-CD-5678',
                vehicleType: 'truck',
                make: 'Tata',
                model: 'Ace',
                year: 2021,
                henCapacity: 300,
                status: 'Active',
                createdAt: now,
                updatedAt: now
            },
            {
                registrationNumber: 'TN-03-EF-9012',
                vehicleType: 'van',
                make: 'Maruti',
                model: 'Omni',
                year: 2020,
                henCapacity: 100,
                status: 'Active',
                createdAt: now,
                updatedAt: now
            }
        ];

        const existing = await queryInterface.sequelize.query(
            "SELECT id FROM vehicles WHERE \"registrationNumber\" = 'TN-01-AB-1234'",
            { type: queryInterface.sequelize.QueryTypes.SELECT }
        );

        if (existing.length === 0) {
            await queryInterface.bulkInsert('vehicles', vehicles, {});
        }
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete('vehicles', null, {});
    }
};
