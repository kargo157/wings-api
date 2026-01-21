'use strict';

/**
 * Seeder: Demo Poultry Orders
 * Creates sample poultry order data with realistic values
 */

module.exports = {
    async up(queryInterface, Sequelize) {
        const now = new Date();

        await queryInterface.bulkInsert('poultry_orders', [
            {
                poultryOrderCode: 'PF001-200126-1',
                date: new Date('2026-01-20T08:00:00'),
                poultryFarmId: 1,
                poultryFarmName: 'Green Valley Poultry',
                vehicleId: 1,
                registrationNumber: 'TN-01-AB-1234',
                birds: 100,
                totalWeight: 220.00,
                deliveredWeight: 210.00,
                tentativePrice: 180.00,
                billingPrice: 185.00,
                createdAt: now,
                updatedAt: now
            },
            {
                poultryOrderCode: 'PF002-210126-1',
                date: new Date('2026-01-21T09:00:00'),
                poultryFarmId: 2,
                poultryFarmName: 'Sunrise Farms',
                vehicleId: 2,
                registrationNumber: 'TN-02-CD-5678',
                birds: 150,
                totalWeight: 345.00,
                deliveredWeight: 340.00,
                tentativePrice: 185.00,
                billingPrice: 190.00,
                createdAt: now,
                updatedAt: now
            },
            {
                poultryOrderCode: 'PF003-220126-1',
                date: new Date('2026-01-22T07:30:00'),
                poultryFarmId: 3,
                poultryFarmName: 'Tamil Nadu Poultry Corporation',
                vehicleId: 3,
                registrationNumber: 'TN-03-EF-9012',
                birds: 200,
                totalWeight: 480.00,
                deliveredWeight: 475.00,
                tentativePrice: 190.00,
                billingPrice: 195.00,
                createdAt: now,
                updatedAt: now
            },
            {
                poultryOrderCode: 'PF004-230126-1',
                date: new Date('2026-01-23T10:00:00'),
                poultryFarmId: 4,
                poultryFarmName: 'Golden Eggs Farm',
                vehicleId: 4,
                registrationNumber: 'TN-04-GH-3456',
                birds: 250,
                totalWeight: 625.00,
                deliveredWeight: 618.00,
                tentativePrice: 195.00,
                billingPrice: 200.00,
                createdAt: now,
                updatedAt: now
            },
            {
                poultryOrderCode: 'PF001-240126-2',
                date: new Date('2026-01-24T08:30:00'),
                poultryFarmId: 1,
                poultryFarmName: 'Green Valley Poultry',
                vehicleId: 5,
                registrationNumber: 'TN-05-IJ-7890',
                birds: 300,
                totalWeight: 750.00,
                deliveredWeight: 742.00,
                tentativePrice: 200.00,
                billingPrice: 205.00,
                createdAt: now,
                updatedAt: now
            }
        ], {});
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete('poultry_orders', {
            poultryOrderCode: {
                [Sequelize.Op.in]: [
                    'PF001-200126-1',
                    'PF002-210126-1',
                    'PF003-220126-1',
                    'PF004-230126-1',
                    'PF001-240126-2'
                ]
            }
        }, {});
    }
};
