'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        const now = new Date();
        const farms = [
            {
                code: 'F001',
                name: 'Green Valley Farm',
                location: 'Coimbatore',
                owner: 'Ramesh',
                phone: '9876543210',
                status: 'Active',
                createdAt: now,
                updatedAt: now
            },
            {
                code: 'F002',
                name: 'Sunrise Poultry',
                location: 'Salem',
                owner: 'Ganesh',
                phone: '9876543211',
                status: 'Active',
                createdAt: now,
                updatedAt: now
            }
        ];

        const existing = await queryInterface.sequelize.query(
            "SELECT id FROM poultry_farms WHERE code = 'F001'",
            { type: queryInterface.sequelize.QueryTypes.SELECT }
        );

        if (existing.length === 0) {
            await queryInterface.bulkInsert('poultry_farms', farms, {});
        }
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete('poultry_farms', null, {});
    }
};
