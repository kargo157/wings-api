'use strict';

/**
 * Seeder: Demo Hen Types
 * Creates standard poultry hen types
 */

module.exports = {
    async up(queryInterface, Sequelize) {
        const now = new Date();

        await queryInterface.bulkInsert('hen_types', [
            {
                code: 'BROILER',
                name: 'Broiler Chicken',
                description: 'Chicken raised specifically for meat production',
                createdAt: now,
                updatedAt: now
            },
            {
                code: 'LAYER',
                name: 'Layer Chicken',
                description: 'Chicken raised primarily for egg production',
                createdAt: now,
                updatedAt: now
            },
            {
                code: 'COUNTRY',
                name: 'Country Chicken',
                description: 'Indigenous free-range chicken breed',
                createdAt: now,
                updatedAt: now
            },
            {
                code: 'KADAKNATH',
                name: 'Kadaknath',
                description: 'Black chicken breed from Madhya Pradesh',
                createdAt: now,
                updatedAt: now
            },
            {
                code: 'ASEEL',
                name: 'Aseel',
                description: 'Indigenous game bird breed',
                createdAt: now,
                updatedAt: now
            }
        ], {});
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete('hen_types', {
            code: {
                [Sequelize.Op.in]: ['BROILER', 'LAYER', 'COUNTRY', 'KADAKNATH', 'ASEEL']
            }
        }, {});
    }
};
