'use strict';

// Seed 002 — Vehicles (5)

module.exports = {
    async up(queryInterface, Sequelize) {
        const now = new Date();
        await queryInterface.bulkInsert('vehicles', [
            { registrationNumber: 'KA-01-AA-1001', vehicleType: 'truck', make: 'Tata', model: 'Ace', year: 2022, henCapacity: 2000, status: 'Active', createdAt: now, updatedAt: now },
            { registrationNumber: 'KA-02-BB-2002', vehicleType: 'truck', make: 'Mahindra', model: 'Bolero', year: 2023, henCapacity: 1500, status: 'Active', createdAt: now, updatedAt: now },
            { registrationNumber: 'KA-03-CC-3003', vehicleType: 'van', make: 'Force', model: 'Traveller', year: 2022, henCapacity: 3000, status: 'Active', createdAt: now, updatedAt: now },
            { registrationNumber: 'KA-04-DD-4004', vehicleType: 'truck', make: 'Ashok Leyland', model: 'Dost', year: 2023, henCapacity: 2500, status: 'Active', createdAt: now, updatedAt: now },
            { registrationNumber: 'KA-05-EE-5005', vehicleType: 'pickup', make: 'Tata', model: 'Xenon', year: 2021, henCapacity: 1000, status: 'Active', createdAt: now, updatedAt: now }
        ]);
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete('vehicles', null, {});
    }
};
