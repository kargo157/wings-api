'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        // Add henTypeId FK column
        await queryInterface.addColumn('poultry_orders', 'henTypeId', {
            type: Sequelize.INTEGER,
            allowNull: true,
            references: {
                model: 'hen_types',
                key: 'id',
            },
            onUpdate: 'CASCADE',
            onDelete: 'SET NULL',
        });

        // Add denormalized henTypeName for quick reads (avoids join in display)
        await queryInterface.addColumn('poultry_orders', 'henTypeName', {
            type: Sequelize.STRING,
            allowNull: true,
        });

        // Index for faster lookups by hen type
        await queryInterface.addIndex('poultry_orders', ['henTypeId']);
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.removeIndex('poultry_orders', ['henTypeId']);
        await queryInterface.removeColumn('poultry_orders', 'henTypeName');
        await queryInterface.removeColumn('poultry_orders', 'henTypeId');
    },
};
