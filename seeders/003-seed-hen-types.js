'use strict';

// Seed 003 — Hen Types (matching migration 003-create-hen-types)

module.exports = {
    async up(queryInterface, Sequelize) {
        const now = new Date();
        await queryInterface.bulkInsert('hen_types', [
            { code: 'BROILER', name: 'Broiler', description: 'Fast-growing meat breed', createdAt: now, updatedAt: now },
            { code: 'LAYER', name: 'Layer', description: 'Egg-laying breed', createdAt: now, updatedAt: now },
            { code: 'COUNTRY', name: 'Country', description: 'Native / desi breed', createdAt: now, updatedAt: now }
        ]);
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete('hen_types', null, {});
    }
};
