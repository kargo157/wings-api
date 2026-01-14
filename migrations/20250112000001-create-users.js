'use strict';

/**
 * Migration: Create Users Table
 * 
 * This migration creates the users table with all necessary fields,
 * constraints, and indexes for the Wings API application.
 */

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('users', {
            id: {
                type: Sequelize.INTEGER,
                primaryKey: true,
                autoIncrement: true,
                allowNull: false
            },
            username: {
                type: Sequelize.STRING(50),
                allowNull: false,
                unique: true
            },
            firstName: {
                type: Sequelize.STRING(100),
                allowNull: false
            },
            lastName: {
                type: Sequelize.STRING(100),
                allowNull: false
            },
            email: {
                type: Sequelize.STRING(255),
                allowNull: false,
                unique: true
            },
            phone: {
                type: Sequelize.STRING(20),
                allowNull: true
            },
            role: {
                type: Sequelize.ENUM('admin', 'driver', 'manager', 'user'),
                allowNull: false,
                defaultValue: 'user'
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
        await queryInterface.addIndex('users', ['email'], {
            unique: true,
            name: 'users_email_unique'
        });

        await queryInterface.addIndex('users', ['username'], {
            unique: true,
            name: 'users_username_unique'
        });

        await queryInterface.addIndex('users', ['status'], {
            name: 'users_status_idx'
        });

        await queryInterface.addIndex('users', ['role'], {
            name: 'users_role_idx'
        });
    },

    async down(queryInterface, Sequelize) {
        // Drop table (indexes are dropped automatically)
        await queryInterface.dropTable('users');
    }
};
