'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.bulkDelete('vehicles', null, {});
        await queryInterface.bulkInsert('vehicles', [
            {
                id: 1,
                registrationNumber: 'TN-20-TY-5171',
                vehicleType: 'truck',
                make: 'Tata',
                purchaseYear: 2022,
                henCapacity: 2000,
                status: 'Active',
                serviceDate: '2026-04-10T00:00:00.000Z',
                insuranceDate: '2026-06-15T00:00:00.000Z',
                fcDueDate: '2026-05-20T00:00:00.000Z',
                taxDate: '2026-03-31T00:00:00.000Z',
                permitDate: '2026-08-01T00:00:00.000Z',
                permitByState: JSON.stringify({ AP: '01/Aug/26', TN: '20/Aug/26', KA: '15/Jul/26' }),
                pollutionDate: '2026-04-30T00:00:00.000Z',
                maintenance: JSON.stringify([
                    { date: '2025-12-10', price: 3500, details: 'Oil change + filter' },
                    { date: '2026-01-25', price: 1200, details: 'Tyre rotation' },
                ]),
                diesel: JSON.stringify([
                    { date: '2026-02-01', amount: 60, amountPerLiter: 95.5, vehicleKM: 2500 },
                    { date: '2026-02-15', amount: 50, amountPerLiter: 94.0, vehicleKM: 2480 },
                    { date: '2026-03-01', amount: 55, amountPerLiter: 96.0, vehicleKM: 2520 },
                ]),
                createdAt: '2026-03-04T15:21:01.168Z',
                updatedAt: '2026-03-04T15:21:01.168Z',
                deletedAt: null,
            },
            {
                id: 2,
                registrationNumber: 'TN-22-TY-5172',
                vehicleType: 'truck',
                make: 'Mahindra',
                purchaseYear: 2023,
                henCapacity: 1500,
                status: 'Active',
                serviceDate: '2026-03-20T00:00:00.000Z',
                insuranceDate: '2026-02-28T00:00:00.000Z',
                fcDueDate: '2026-03-15T00:00:00.000Z',
                taxDate: '2026-07-31T00:00:00.000Z',
                permitDate: '2026-03-25T00:00:00.000Z',
                permitByState: JSON.stringify({ AP: '25/Mar/26', TN: '30/Mar/26', KA: '20/Feb/26' }),
                pollutionDate: '2026-06-10T00:00:00.000Z',
                maintenance: JSON.stringify([
                    { date: '2026-01-05', price: 4800, details: 'Full service' },
                    { date: '2026-02-20', price: 800, details: 'Brake pad replacement' },
                ]),
                diesel: JSON.stringify([
                    { date: '2026-02-05', amount: 45, amountPerLiter: 93.5, vehicleKM: 2200 },
                    { date: '2026-02-22', amount: 50, amountPerLiter: 94.5, vehicleKM: 2250 },
                    { date: '2026-03-08', amount: 48, amountPerLiter: 95.0, vehicleKM: 2300 },
                ]),
                createdAt: '2026-03-04T15:21:01.168Z',
                updatedAt: '2026-03-04T15:21:01.168Z',
                deletedAt: null,
            },
            {
                id: 3,
                registrationNumber: 'TN-24-TY-5173',
                vehicleType: 'van',
                make: 'Force',
                purchaseYear: 2022,
                henCapacity: 3000,
                status: 'Active',
                serviceDate: '2026-05-01T00:00:00.000Z',
                insuranceDate: '2026-09-30T00:00:00.000Z',
                fcDueDate: '2026-07-15T00:00:00.000Z',
                taxDate: '2026-09-30T00:00:00.000Z',
                permitDate: '2027-01-15T00:00:00.000Z',
                permitByState: JSON.stringify({ AP: '10/Jan/27', TN: '15/Jan/27', KA: '05/Dec/26' }),
                pollutionDate: '2026-03-18T00:00:00.000Z',
                maintenance: JSON.stringify([
                    { date: '2025-11-20', price: 6200, details: 'Engine overhaul' },
                    { date: '2026-01-10', price: 950, details: 'Air filter change' },
                    { date: '2026-03-01', price: 2100, details: 'AC service' },
                ]),
                diesel: JSON.stringify([
                    { date: '2026-01-28', amount: 80, amountPerLiter: 92.5, vehicleKM: 2800 },
                    { date: '2026-02-12', amount: 75, amountPerLiter: 93.0, vehicleKM: 2750 },
                    { date: '2026-02-28', amount: 70, amountPerLiter: 94.0, vehicleKM: 2900 },
                    { date: '2026-03-10', amount: 65, amountPerLiter: 95.5, vehicleKM: 3000 },
                ]),
                createdAt: '2026-03-04T15:21:01.168Z',
                updatedAt: '2026-03-04T15:21:01.168Z',
                deletedAt: null,
            },
            {
                id: 4,
                registrationNumber: 'TN-26-TY-5174',
                vehicleType: 'truck',
                make: 'Ashok Leyland',
                purchaseYear: 2023,
                henCapacity: 2500,
                status: 'Maintenance',
                serviceDate: '2026-02-15T00:00:00.000Z',
                insuranceDate: '2026-12-31T00:00:00.000Z',
                fcDueDate: '2026-10-20T00:00:00.000Z',
                taxDate: '2026-03-31T00:00:00.000Z',
                permitDate: '2026-11-05T00:00:00.000Z',
                permitByState: JSON.stringify({ AP: '05/Nov/26', TN: '10/Nov/26', KA: '01/Oct/26' }),
                pollutionDate: '2026-01-20T00:00:00.000Z',
                maintenance: JSON.stringify([
                    { date: '2025-10-15', price: 5500, details: 'Suspension repair' },
                    { date: '2026-02-10', price: 3200, details: 'Clutch replacement' },
                ]),
                diesel: JSON.stringify([
                    { date: '2026-01-15', amount: 55, amountPerLiter: 94.0, vehicleKM: 2350 },
                    { date: '2026-02-08', amount: 60, amountPerLiter: 95.5, vehicleKM: 2400 },
                ]),
                createdAt: '2026-03-04T15:21:01.168Z',
                updatedAt: '2026-03-04T15:21:01.168Z',
                deletedAt: null,
            },
            {
                id: 5,
                registrationNumber: 'TN-28-TY-5175',
                vehicleType: 'pickup',
                make: 'Tata',
                purchaseYear: 2021,
                henCapacity: 1000,
                status: 'Active',
                serviceDate: '2026-06-30T00:00:00.000Z',
                insuranceDate: '2026-04-30T00:00:00.000Z',
                fcDueDate: '2026-08-31T00:00:00.000Z',
                taxDate: '2026-06-30T00:00:00.000Z',
                permitDate: '2026-04-10T00:00:00.000Z',
                permitByState: JSON.stringify({ AP: '10/Apr/26', TN: '20/Apr/26', KA: '30/Mar/26' }),
                pollutionDate: '2026-05-25T00:00:00.000Z',
                maintenance: JSON.stringify([
                    { date: '2025-12-20', price: 2800, details: 'Tyre replacement (2 tyres)' },
                    { date: '2026-02-05', price: 600, details: 'Battery replacement' },
                ]),
                diesel: JSON.stringify([
                    { date: '2026-02-10', amount: 35, amountPerLiter: 93.5, vehicleKM: 1800 },
                    { date: '2026-02-25', amount: 40, amountPerLiter: 94.0, vehicleKM: 1850 },
                    { date: '2026-03-05', amount: 38, amountPerLiter: 94.5, vehicleKM: 1900 },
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
