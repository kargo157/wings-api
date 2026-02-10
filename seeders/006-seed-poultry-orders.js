'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.bulkInsert('poultry_orders', [
            {
                poultryOrderCode: "PF-001-100226-1",
                date: "2026-02-10T00:00:00.000Z",
                poultryFarmId: 1,
                poultryFarmName: "Green Valley Poultry",
                vehicleId: 1,
                registrationNumber: "TN-01-AB-1234",
                birds: 100,
                totalWeight: 100.00,
                deliveredWeight: 90.00,
                tentativePrice: 100.00,
                billingPrice: 100.00,
                createdAt: new Date(),
                updatedAt: new Date()
            }
        ]);
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete('poultry_orders', null, {});
    }
};
