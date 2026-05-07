'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('delivery_expenses', {
            id: {
                type: Sequelize.UUID,
                defaultValue: Sequelize.literal('gen_random_uuid()'),
                primaryKey: true,
                allowNull: false,
            },
            poultryOrderId: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: 'poultry_orders',
                    key: 'id',
                },
                onUpdate: 'CASCADE',
                onDelete: 'RESTRICT',
            },
            poultryOrderCode: {
                type: Sequelize.STRING(100),
                allowNull: false,
            },
            driverName: {
                type: Sequelize.STRING(100),
                allowNull: true,
            },
            driverId: {
                type: Sequelize.INTEGER,
                allowNull: true,
                references: {
                    model: 'users',
                    key: 'id',
                },
                onUpdate: 'CASCADE',
                onDelete: 'SET NULL',
            },
            vehicleId: {
                type: Sequelize.INTEGER,
                allowNull: true,
                references: {
                    model: 'vehicles',
                    key: 'id',
                },
                onUpdate: 'CASCADE',
                onDelete: 'SET NULL',
            },
            registrationNumber: {
                type: Sequelize.STRING(50),
                allowNull: true,
            },
            expenseDate: {
                type: Sequelize.DATEONLY,
                allowNull: false,
                defaultValue: Sequelize.literal('CURRENT_DATE'),
            },
            tiffin: {
                type: Sequelize.DECIMAL(10, 2),
                allowNull: false,
                defaultValue: 0.00,
            },
            lunch: {
                type: Sequelize.DECIMAL(10, 2),
                allowNull: false,
                defaultValue: 0.00,
            },
            dinner: {
                type: Sequelize.DECIMAL(10, 2),
                allowNull: false,
                defaultValue: 0.00,
            },
            tea: {
                type: Sequelize.DECIMAL(10, 2),
                allowNull: false,
                defaultValue: 0.00,
            },
            fine: {
                type: Sequelize.DECIMAL(10, 2),
                allowNull: false,
                defaultValue: 0.00,
            },
            extraCharges: {
                type: Sequelize.DECIMAL(10, 2),
                allowNull: false,
                defaultValue: 0.00,
            },
            startKm: {
                type: Sequelize.DECIMAL(10, 2),
                allowNull: false,
            },
            endKm: {
                type: Sequelize.DECIMAL(10, 2),
                allowNull: false,
            },
            notes: {
                type: Sequelize.TEXT,
                allowNull: true,
            },
            createdAt: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
            },
            updatedAt: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
            },
        });

        // One expense per poultry order — prevents duplicates
        await queryInterface.addIndex('delivery_expenses', ['poultryOrderId'], {
            unique: true,
            name: 'delivery_expenses_poultryOrderId_unique',
        });

        await queryInterface.addIndex('delivery_expenses', ['expenseDate']);
        await queryInterface.addIndex('delivery_expenses', ['driverId']);
        await queryInterface.addIndex('delivery_expenses', ['vehicleId']);
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.dropTable('delivery_expenses');
    },
};
