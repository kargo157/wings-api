'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        const now = new Date();
        const henTypes = [
            {
                code: 'BV-COBB-400',
                name: 'Cobb 400',
                description: 'Standard broiler breed',
                createdAt: now,
                updatedAt: now
            },
            {
                code: 'BV-ROSS-308',
                name: 'Ross 308',
                description: 'High yield broiler',
                createdAt: now,
                updatedAt: now
            },
            {
                code: 'BV-BV380',
                name: 'BV 380',
                description: 'Layer breed',
                createdAt: now,
                updatedAt: now
            }
        ];

        const existing = await queryInterface.sequelize.query(
            "SELECT id FROM hen_types WHERE code = 'BV-COBB-400'",
            { type: queryInterface.sequelize.QueryTypes.SELECT }
        );

        if (existing.length === 0) {
            await queryInterface.bulkInsert('hen_types', henTypes, {});
        }
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete('hen_types', null, {});
    }
};
