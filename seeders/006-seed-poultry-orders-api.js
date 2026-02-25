'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        const now = new Date();

        await queryInterface.bulkInsert('poultry_orders', [
            {
                id: 1,
                poultryOrderCode: 'PF001-240226-1',
                date: new Date('2026-02-24T00:00:00.000Z'),
                poultryFarmId: 1,
                poultryFarmName: 'Green Valley Poultry Farm',
                vehicleId: 1,
                registrationNumber: 'TN-01-AB-1234',
                driverId: null,
                driverName: null,
                birds: 100,
                totalWeight: '100.00',
                deliveredWeight: '100.00',
                tentativePrice: '100.00',
                billingPrice: '100.00',
                status: 'Completed',
                createdAt: now,
                updatedAt: now,
            },
        ]);
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete('poultry_orders', {
            poultryOrderCode: ['PF001-240226-1'],
        });
    },
};
