'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        const now = new Date();

        const users = await queryInterface.sequelize.query(
            `SELECT id, username FROM users WHERE username IN ('rajesh_driver','suresh_driver') ORDER BY id ASC`,
            { type: Sequelize.QueryTypes.SELECT }
        );
        const userMap = {};
        users.forEach(u => { userMap[u.username] = u.id; });

        const farms = await queryInterface.sequelize.query(
            `SELECT id FROM poultry_farms ORDER BY id ASC LIMIT 2`,
            { type: Sequelize.QueryTypes.SELECT }
        );
        const vehicles = await queryInterface.sequelize.query(
            `SELECT id FROM vehicles ORDER BY id ASC LIMIT 2`,
            { type: Sequelize.QueryTypes.SELECT }
        );

        const farmIds = farms.map(f => f.id);
        const vehicleIds = vehicles.map(v => v.id);

        const d1 = new Date('2026-01-01T08:00:00.000Z');
        const d2 = new Date('2026-01-05T08:00:00.000Z');
        const d3 = new Date('2026-02-10T08:00:00.000Z');
        const d4 = new Date('2026-02-15T08:00:00.000Z');

        await queryInterface.bulkInsert('poultry_orders', [
            {
                poultryOrderCode: 'PF001-260101-1',
                date: d1,
                poultryFarmId: farmIds[0],
                poultryFarmName: 'Green Valley Poultry Farm',
                vehicleId: vehicleIds[0],
                registrationNumber: 'TN-01-AB-1234',
                driverId: userMap['rajesh_driver'] || null,
                driverName: 'Rajesh Kumar',
                birds: 500,
                totalWeight: '500.00',
                deliveredWeight: '495.00',
                tentativePrice: '100.00',
                billingPrice: '100.00',
                status: 'Completed',
                createdAt: d1,
                updatedAt: d1,
            },
            {
                poultryOrderCode: 'PF002-260105-2',
                date: d2,
                poultryFarmId: farmIds[1] || farmIds[0],
                poultryFarmName: 'Sunrise Poultry Hub',
                vehicleId: vehicleIds[1],
                registrationNumber: 'TN-02-CD-5678',
                driverId: userMap['suresh_driver'] || null,
                driverName: 'Suresh Patel',
                birds: 500,
                totalWeight: '500.00',
                deliveredWeight: '490.00',
                tentativePrice: '100.00',
                billingPrice: '100.00',
                status: 'Completed',
                createdAt: d2,
                updatedAt: d2,
            },
            {
                poultryOrderCode: 'PF003-260210-3',
                date: d3,
                poultryFarmId: farmIds[0],
                poultryFarmName: 'Green Valley Poultry Farm',
                vehicleId: vehicleIds[0],
                registrationNumber: 'TN-01-AB-1234',
                driverId: userMap['rajesh_driver'] || null,
                driverName: 'Rajesh Kumar',
                birds: 600,
                totalWeight: '600.00',
                deliveredWeight: '595.00',
                tentativePrice: '100.00',
                billingPrice: '100.00',
                status: 'Completed',
                createdAt: d3,
                updatedAt: d3,
            },
            {
                poultryOrderCode: 'PF004-260215-4',
                date: d4,
                poultryFarmId: farmIds[1] || farmIds[0],
                poultryFarmName: 'Sunrise Poultry Hub',
                vehicleId: vehicleIds[1],
                registrationNumber: 'TN-02-CD-5678',
                driverId: userMap['suresh_driver'] || null,
                driverName: 'Suresh Patel',
                birds: 600,
                totalWeight: '600.00',
                deliveredWeight: '590.00',
                tentativePrice: '100.00',
                billingPrice: '100.00',
                status: 'Completed',
                createdAt: d4,
                updatedAt: d4,
            }
        ]);
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete('poultry_orders', {
            poultryOrderCode: ['PF001-260101-1', 'PF002-260105-2', 'PF003-260210-3', 'PF004-260215-4']
        });
    }
};
