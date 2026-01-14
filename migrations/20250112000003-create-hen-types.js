'use strict';

/**
 * Migration: Create HenTypes Table
 */

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('hen_types', {
            id: {
                type: Sequelize.INTEGER,
                primaryKey: true,
                autoIncrement: true,
                allowNull: false
            },
            code: {
                type: Sequelize.STRING(50),
                allowNull: false,
                unique: true
            },
            name: {
                type: Sequelize.STRING(100),
                allowNull: false
            },
            description: {
                type: Sequelize.TEXT,
                allowNull: true
            },
            createdAt: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
            },
            updatedAt: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
            }
        });

        // Add indexes
        await queryInterface.addIndex('hen_types', ['code'], {
            unique: true,
            name: 'hen_types_code_unique'
        });
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.dropTable('hen_types');
    }
};
