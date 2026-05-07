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
            registrationNumber: {
                type: Sequelize.STRING(50),
                allowNull: false,
                unique: true
            },
            vehicleType: {
                type: Sequelize.ENUM('truck', 'van', 'pickup'),
                allowNull: false,
                defaultValue: 'pickup'
            },
            make: {
                type: Sequelize.STRING(100),
                allowNull: true
            },
            henCapacity: {
                type: Sequelize.INTEGER,
                allowNull: false,
                defaultValue: 0
            },
            purchaseYear: {
                type: Sequelize.INTEGER,
                allowNull: true
            },
            status: {
                type: Sequelize.ENUM('Active', 'Inactive', 'Maintenance'),
                allowNull: false,
                defaultValue: 'Active'
            },
            // Compliance & Maintenance Dates
            serviceDate: {
                type: Sequelize.DATE,
                allowNull: true,
                comment: 'Next scheduled service date'
            },
            insuranceDate: {
                type: Sequelize.DATE,
                allowNull: true,
                comment: 'Insurance expiry date'
            },
            fcDueDate: {
                type: Sequelize.DATE,
                allowNull: true,
                comment: 'Fitness Certificate due date'
            },
            taxDate: {
                type: Sequelize.DATE,
                allowNull: true,
                comment: 'Tax due date'
            },
            permitDate: {
                type: Sequelize.DATE,
                allowNull: true,
                comment: 'Permit expiry date'
            },
            pollutionDate: {
                type: Sequelize.DATE,
                allowNull: true,
                comment: 'Pollution (PUC) certificate due date'
            },
            // JSON Fields
            permitByState: {
                type: Sequelize.JSON,
                allowNull: true,
                defaultValue: {},
                comment: 'State-wise permit expiry dates: {"AP": "2026-05-01", "KA": "2026-06-15"}'
            },
            diesel: {
                type: Sequelize.JSON,
                allowNull: true,
                defaultValue: [],
                comment: 'Array of diesel refill records: [{date: ISO string, amount: number, amountPerLiter: number, vehicleKM: number}]'
            },
            maintenance: {
                type: Sequelize.JSON,
                allowNull: true,
                defaultValue: [],
                comment: 'Array of maintenance records: [{date: ISO string, price: number, details: string}]'
            },
            avgMileage: {
                type: Sequelize.DECIMAL(5, 2),
                allowNull: true,
                comment: 'Average mileage (e.g., 10.50 km/L)'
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

        await queryInterface.addIndex('vehicles', ['registrationNumber'], { unique: true });
        await queryInterface.addIndex('vehicles', ['status']);
        await queryInterface.addIndex('vehicles', ['serviceDate']);
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.dropTable('vehicles');
    }
};
