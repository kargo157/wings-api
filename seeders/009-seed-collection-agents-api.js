'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        const users = await queryInterface.sequelize.query(
            `SELECT id, username FROM users WHERE username IN ('admin', 'rajesh_driver', 'suresh_driver') ORDER BY id ASC`,
            { type: Sequelize.QueryTypes.SELECT }
        );

        const userMap = {};
        users.forEach(u => { userMap[u.username] = u.id; });
        const adminId = userMap['admin'];
        const driverId1 = userMap['rajesh_driver'] || adminId;
        const driverId2 = userMap['suresh_driver'] || adminId;

        const shops = await queryInterface.sequelize.query(
            `SELECT id, code FROM shops ORDER BY code ASC LIMIT 10`,
            { type: Sequelize.QueryTypes.SELECT }
        );

        const collections = [];
        for (let i = 0; i < 10; i++) {
            const padded = String(i + 1).padStart(2, '0');
            const date = i < 5 ? new Date('2026-01-01T15:00:00.000Z') : new Date('2026-01-05T15:00:00.000Z');
            const driver = i < 5 ? driverId1 : driverId2;
            const vehicle = i < 5 ? 1 : 2;

            collections.push({
                id: `c1000001-0000-0000-0000-0000000000${padded}`,
                shopId: shops[i].id,
                collectedById: driver,
                vehicleId: vehicle,
                amountCollected: 10000.00,
                paymentMode: 'Cash',
                source: 'Vehicle',
                status: 'Verified',
                collectedAt: date,
                notes: 'Collected upon delivery in Jan',
                referenceNumber: null,
                createdAt: date,
                updatedAt: date,
            });
        }

        await queryInterface.bulkInsert('collections', collections);
    },

    async down(queryInterface, Sequelize) {
        const ids = Array.from({ length: 10 }).map((_, i) => {
            return `c1000001-0000-0000-0000-0000000000${String(i + 1).padStart(2, '0')}`;
        });
        await queryInterface.bulkDelete('collections', { id: ids });
    }
};
