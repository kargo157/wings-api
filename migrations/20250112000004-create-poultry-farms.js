'use strict';

/**
 * Migration: Create PoultryFarms Table
 */

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('poultry_farms', {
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
            location: {
                type: Sequelize.STRING(255),
                allowNull: true
            },
            owner: {
                type: Sequelize.STRING(100),
                allowNull: true
            },
            pointOfContactName: {
                type: Sequelize.STRING(100),
                allowNull: true
            },
            pointOfContactPhone: {
                type: Sequelize.STRING(20),
                allowNull: true
            },
            phone: {
                type: Sequelize.STRING(20),
                allowNull: true
            },
            status: {
                type: Sequelize.ENUM('active', 'inactive'),
                allowNull: false,
                defaultValue: 'active'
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
        await queryInterface.addIndex('poultry_farms', ['code'], {
            unique: true,
            name: 'poultry_farms_code_unique'
        });

        await queryInterface.addIndex('poultry_farms', ['status'], {
            name: 'poultry_farms_status_idx'
        });
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.dropTable('poultry_farms');
    }
};
