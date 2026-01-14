'use strict';

/**
 * Migration: Add year column to vehicles table
 */

module.exports = {
    async up(queryInterface, Sequelize) {
        // Check if column exists before adding
        const tableInfo = await queryInterface.describeTable('vehicles');

        if (!tableInfo.year) {
            await queryInterface.addColumn('vehicles', 'year', {
                type: Sequelize.INTEGER,
                allowNull: true,
                after: 'model'
            });
        }
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.removeColumn('vehicles', 'year');
    }
};
