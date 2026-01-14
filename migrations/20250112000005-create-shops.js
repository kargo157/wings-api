'use strict';

/**
 * Migration: Create Shops Table
 */

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('shops', {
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
            owner: {
                type: Sequelize.STRING(100),
                allowNull: true
            },
            phoneNumber: {
                type: Sequelize.STRING(20),
                allowNull: true
            },
            location: {
                type: Sequelize.STRING(255),
                allowNull: true
            },
            status: {
                type: Sequelize.ENUM('active', 'inactive', 'suspended'),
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
            },
            deletedAt: {
                type: Sequelize.DATE,
                allowNull: true
            }
        });

        // Add indexes
        await queryInterface.addIndex('shops', ['code'], {
            unique: true,
            name: 'shops_code_unique'
        });

        await queryInterface.addIndex('shops', ['status'], {
            name: 'shops_status_idx'
        });
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.dropTable('shops');
    }
};
