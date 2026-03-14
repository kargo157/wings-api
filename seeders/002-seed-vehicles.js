'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.bulkDelete('vehicles', null, {});
        await queryInterface.bulkInsert('vehicles', [
            {
                id: 1,
                registrationNumber: 'KA-01-AA-1001',
                vehicleType: 'truck',
                make: 'Tata',
                model: 'Ace',
                year: 2022,
                henCapacity: 2000,
                status: 'Active',
                avgMileage: 12.5,
                serviceDate: '2026-04-10T00:00:00.000Z',
                insuranceDate: '2026-06-15T00:00:00.000Z',
                fcDueDate: '2026-05-20T00:00:00.000Z',
                taxDate: '2026-03-31T00:00:00.000Z',
                permitDate: '2026-08-01T00:00:00.000Z',
                pollutionDate: '2026-04-30T00:00:00.000Z',
                maintenance: JSON.stringify([
                    { date: '2025-12-10', price: 3500, details: 'Oil change + filter' },
                    { date: '2026-01-25', price: 1200, details: 'Tyre rotation' },
                ]),
                diesel: JSON.stringify([
                    { date: '2026-02-01', amount: 60 },
                    { date: '2026-02-15', amount: 50 },
                    { date: '2026-03-01', amount: 55 },
                ]),
                createdAt: '2026-03-04T15:21:01.168Z',
                updatedAt: '2026-03-04T15:21:01.168Z',
                deletedAt: null,
            },
            {
                id: 2,
                registrationNumber: 'KA-02-BB-2002',
                vehicleType: 'truck',
                make: 'Mahindra',
                model: 'Bolero',
                year: 2023,
                henCapacity: 1500,
                status: 'Active',
                avgMileage: 14.0,
                serviceDate: '2026-03-20T00:00:00.000Z',
                insuranceDate: '2026-02-28T00:00:00.000Z',  // expired
                fcDueDate: '2026-03-15T00:00:00.000Z',       // expired
                taxDate: '2026-07-31T00:00:00.000Z',
                permitDate: '2026-03-25T00:00:00.000Z',      // due soon
                pollutionDate: '2026-06-10T00:00:00.000Z',
                maintenance: JSON.stringify([
                    { date: '2026-01-05', price: 4800, details: 'Full service' },
                    { date: '2026-02-20', price: 800, details: 'Brake pad replacement' },
                ]),
                diesel: JSON.stringify([
                    { date: '2026-02-05', amount: 45 },
                    { date: '2026-02-22', amount: 50 },
                    { date: '2026-03-08', amount: 48 },
                ]),
                createdAt: '2026-03-04T15:21:01.168Z',
                updatedAt: '2026-03-04T15:21:01.168Z',
                deletedAt: null,
            },
            {
                id: 3,
                registrationNumber: 'KA-03-CC-3003',
                vehicleType: 'van',
                make: 'Force',
                model: 'Traveller',
                year: 2022,
                henCapacity: 3000,
                status: 'Active',
                avgMileage: 10.8,
                serviceDate: '2026-05-01T00:00:00.000Z',
                insuranceDate: '2026-09-30T00:00:00.000Z',
                fcDueDate: '2026-07-15T00:00:00.000Z',
                taxDate: '2026-09-30T00:00:00.000Z',
                permitDate: '2027-01-15T00:00:00.000Z',
                pollutionDate: '2026-03-18T00:00:00.000Z',   // due soon
                maintenance: JSON.stringify([
                    { date: '2025-11-20', price: 6200, details: 'Engine overhaul' },
                    { date: '2026-01-10', price: 950, details: 'Air filter change' },
                    { date: '2026-03-01', price: 2100, details: 'AC service' },
                ]),
                diesel: JSON.stringify([
                    { date: '2026-01-28', amount: 80 },
                    { date: '2026-02-12', amount: 75 },
                    { date: '2026-02-28', amount: 70 },
                    { date: '2026-03-10', amount: 65 },
                ]),
                createdAt: '2026-03-04T15:21:01.168Z',
                updatedAt: '2026-03-04T15:21:01.168Z',
                deletedAt: null,
            },
            {
                id: 4,
                registrationNumber: 'KA-04-DD-4004',
                vehicleType: 'truck',
                make: 'Ashok Leyland',
                model: 'Dost',
                year: 2023,
                henCapacity: 2500,
                status: 'Maintenance',
                avgMileage: 11.2,
                serviceDate: '2026-02-15T00:00:00.000Z',     // overdue
                insuranceDate: '2026-12-31T00:00:00.000Z',
                fcDueDate: '2026-10-20T00:00:00.000Z',
                taxDate: '2026-03-31T00:00:00.000Z',          // due soon
                permitDate: '2026-11-05T00:00:00.000Z',
                pollutionDate: '2026-01-20T00:00:00.000Z',    // expired
                maintenance: JSON.stringify([
                    { date: '2025-10-15', price: 5500, details: 'Suspension repair' },
                    { date: '2026-02-10', price: 3200, details: 'Clutch replacement' },
                ]),
                diesel: JSON.stringify([
                    { date: '2026-01-15', amount: 55 },
                    { date: '2026-02-08', amount: 60 },
                ]),
                createdAt: '2026-03-04T15:21:01.168Z',
                updatedAt: '2026-03-04T15:21:01.168Z',
                deletedAt: null,
            },
            {
                id: 5,
                registrationNumber: 'KA-05-EE-5005',
                vehicleType: 'pickup',
                make: 'Tata',
                model: 'Xenon',
                year: 2021,
                henCapacity: 1000,
                status: 'Active',
                avgMileage: 13.3,
                serviceDate: '2026-06-30T00:00:00.000Z',
                insuranceDate: '2026-04-30T00:00:00.000Z',
                fcDueDate: '2026-08-31T00:00:00.000Z',
                taxDate: '2026-06-30T00:00:00.000Z',
                permitDate: '2026-04-10T00:00:00.000Z',
                pollutionDate: '2026-05-25T00:00:00.000Z',
                maintenance: JSON.stringify([
                    { date: '2025-12-20', price: 2800, details: 'Tyre replacement (2 tyres)' },
                    { date: '2026-02-05', price: 600, details: 'Battery replacement' },
                ]),
                diesel: JSON.stringify([
                    { date: '2026-02-10', amount: 35 },
                    { date: '2026-02-25', amount: 40 },
                    { date: '2026-03-05', amount: 38 },
                ]),
                createdAt: '2026-03-04T15:21:01.168Z',
                updatedAt: '2026-03-04T15:21:01.168Z',
                deletedAt: null,
            },
        ]);

        // Reset auto-increment sequence to max id
        await queryInterface.sequelize.query(
            `SELECT setval('vehicles_id_seq', (SELECT COALESCE(MAX(id), 0) FROM vehicles));`
        );
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete('vehicles', null, {});
    },
};
