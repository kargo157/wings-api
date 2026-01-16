'use strict';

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
                type: Sequelize.ENUM('truck', 'van', 'pickup', 'other'),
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
                type: Sequelize.ENUM('Active', 'Inactive', 'Maintenance'),
                allowNull: false,
                defaultValue: 'Active'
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

        await queryInterface.addIndex('vehicles', ['vehicleId'], { unique: true });
        await queryInterface.addIndex('vehicles', ['registrationNumber'], { unique: true });
        await queryInterface.addIndex('vehicles', ['status']);
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.dropTable('vehicles');
    }
};
