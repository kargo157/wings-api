'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('poultry_orders', {
            id: {
                type: Sequelize.INTEGER,
                primaryKey: true,
                autoIncrement: true,
                allowNull: false
            },
            poultryOrderCode: {
                type: Sequelize.STRING(100),
                allowNull: false,
                unique: true
            },
            date: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
            },
            poultryFarmId: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: 'poultry_farms',
                    key: 'id'
                },
                onUpdate: 'CASCADE',
                onDelete: 'SET NULL'
            },
            poultryFarmName: {
                type: Sequelize.STRING(100),
                allowNull: false
            },
            vehicleId: {
                type: Sequelize.INTEGER,
                allowNull: true,
                references: {
                    model: 'vehicles',
                    key: 'id'
                },
                onUpdate: 'CASCADE',
                onDelete: 'SET NULL'
            },
            registrationNumber: {
                type: Sequelize.STRING(50),
                allowNull: true
            },
            driverId: {
                type: Sequelize.INTEGER,
                allowNull: true,
                references: {
                    model: 'users',
                    key: 'id'
                },
                onUpdate: 'CASCADE',
                onDelete: 'SET NULL'
            },
            driverName: {
                type: Sequelize.STRING(100),
                allowNull: true
            },
            henTypeId: {
                type: Sequelize.INTEGER,
                allowNull: true,
                references: {
                    model: 'hen_types',
                    key: 'id'
                },
                onUpdate: 'CASCADE',
                onDelete: 'SET NULL'
            },
            henTypeName: {
                type: Sequelize.STRING(100),
                allowNull: true
            },

            birds: {
                type: Sequelize.INTEGER,
                allowNull: false
            },
            totalWeight: {
                type: Sequelize.DECIMAL(10, 2),
                allowNull: false
            },
            deliveredWeight: {
                type: Sequelize.DECIMAL(10, 2),
                allowNull: true
            },
            tentativePrice: {
                type: Sequelize.DECIMAL(10, 2),
                allowNull: false
            },
            billingPrice: {
                type: Sequelize.DECIMAL(10, 2),
                allowNull: false
            },
            status: {
                type: Sequelize.STRING(50),
                allowNull: false,
                defaultValue: 'Loaded'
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

        await queryInterface.addIndex('poultry_orders', ['poultryOrderCode'], { unique: true });
        await queryInterface.addIndex('poultry_orders', ['poultryFarmId']);
        await queryInterface.addIndex('poultry_orders', ['vehicleId']);
        await queryInterface.addIndex('poultry_orders', ['henTypeId']);
        await queryInterface.addIndex('poultry_orders', ['date']);
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.dropTable('poultry_orders');
    }
};
