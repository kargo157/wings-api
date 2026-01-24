'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        const farms = await queryInterface.sequelize.query(
            "SELECT id, name FROM poultry_farms LIMIT 1",
            { type: queryInterface.sequelize.QueryTypes.SELECT }
        );
        if (!farms.length) return;
        const farm = farms[0];

        // Vehicles (optional)
        const vehicles = await queryInterface.sequelize.query(
            "SELECT id, \"registrationNumber\" FROM vehicles LIMIT 1",
            { type: queryInterface.sequelize.QueryTypes.SELECT }
        );
        const vehicle = vehicles.length ? vehicles[0] : null;

        const now = new Date();

        const orders = [
            {
                poultryOrderCode: 'PO-001',
                date: now,
                poultryFarmId: farm.id,
                poultryFarmName: farm.name,
                vehicleId: vehicle ? vehicle.id : null,
                registrationNumber: vehicle ? vehicle.registrationNumber : null,
                birds: 1000,
                totalWeight: 2000.5,
                tentativePrice: 100,
                billingPrice: 105,
                status: 'Created',
                createdAt: now,
                updatedAt: now
            }
        ];

        const existing = await queryInterface.sequelize.query(
            "SELECT id FROM poultry_orders WHERE \"poultryOrderCode\" = 'PO-001'",
            { type: queryInterface.sequelize.QueryTypes.SELECT }
        );

        if (existing.length === 0) {
            await queryInterface.bulkInsert('poultry_orders', orders, {});
        }
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete('poultry_orders', null, {});
    }
};
