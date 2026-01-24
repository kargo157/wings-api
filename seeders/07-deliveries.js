'use strict';
const { v4: uuidv4 } = require('uuid');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        const vehicles = await queryInterface.sequelize.query(
            "SELECT id FROM vehicles LIMIT 1",
            { type: queryInterface.sequelize.QueryTypes.SELECT }
        );
        const drivers = await queryInterface.sequelize.query(
            "SELECT id FROM users WHERE role = 'driver' LIMIT 1",
            { type: queryInterface.sequelize.QueryTypes.SELECT }
        );

        if (!vehicles.length || !drivers.length) return;
        const vehicleId = vehicles[0].id;
        const driverId = drivers[0].id;

        const now = new Date();

        const deliveries = [
            {
                id: uuidv4(),
                status: 'Planned',
                vehicleId: vehicleId,
                driverId: driverId,
                totalPlannedHens: 100,
                totalPlannedWeight: 150.0,
                createdAt: now,
                updatedAt: now
            },
            {
                id: uuidv4(),
                status: 'Completed',
                vehicleId: vehicleId,
                driverId: driverId,
                totalPlannedHens: 50,
                totalDeliveredHens: 50,
                totalPlannedWeight: 75.0,
                totalActualWeight: 74.5,
                completedAt: now,
                createdAt: now,
                updatedAt: now
            }
        ];

        // Simple check to avoid duplicates if re-running
        const existing = await queryInterface.sequelize.query(
            "SELECT id FROM deliveries LIMIT 1",
            { type: queryInterface.sequelize.QueryTypes.SELECT }
        );

        if (existing.length === 0) {
            await queryInterface.bulkInsert('deliveries', deliveries, {});
        }
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete('deliveries', null, {});
    }
};
