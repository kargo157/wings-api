'use strict';

/**
 * Migration: Create Vehicles Table
 */

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('vehicles', {
            id: {
                type: Sequelize.INTEGER,
                primaryKey: true,
                autoIncrement: true,
                allowNull: false
            },
            vehicleId: {
                type: Sequelize.STRING(50),
                allowNull: false,
                unique: true
            },
            registrationNumber: {
                type: Sequelize.STRING(50),
                allowNull: false,
                unique: true
            },
            vehicleType: {
                type: Sequelize.ENUM('truck', 'pickup', 'van', 'other'),
                allowNull: false,
                defaultValue: 'pickup'
            },
            make: {
                type: Sequelize.STRING(100),
                allowNull: true
            },
            model: {
                type: Sequelize.STRING(100),
                allowNull: true
            },
            year: {
                type: Sequelize.INTEGER,
                allowNull: true
            },
            henCapacity: {
                type: Sequelize.INTEGER,
                allowNull: false,
                defaultValue: 0
            },
            status: {
                type: Sequelize.ENUM('active', 'inactive', 'maintenance', 'retired'),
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
        await queryInterface.addIndex('vehicles', ['vehicleId'], {
            unique: true,
            name: 'vehicles_vehicleid_unique'
        });

        await queryInterface.addIndex('vehicles', ['registrationNumber'], {
            unique: true,
            name: 'vehicles_registration_unique'
        });

        await queryInterface.addIndex('vehicles', ['status'], {
            name: 'vehicles_status_idx'
        });
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.dropTable('vehicles');
    }
};
