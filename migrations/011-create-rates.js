'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        // Create rates table
        await queryInterface.createTable('rates', {
            id: {
                type: Sequelize.INTEGER,
                autoIncrement: true,
                primaryKey: true,
                allowNull: false
            },
            date: {
                type: Sequelize.DATE,
                allowNull: false,
                unique: true
            },
            vencob: {
                type: Sequelize.DECIMAL(10, 2),
                allowNull: false
            },
            ctbta: {
                type: Sequelize.DECIMAL(10, 2),
                allowNull: false
            },
            cpwa: {
                type: Sequelize.DECIMAL(10, 2),
                allowNull: false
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

        // Add index on date
        await queryInterface.addIndex('rates', ['date']);

        // Create rate_details table (one-to-many from rates)
        await queryInterface.createTable('rate_details', {
            id: {
                type: Sequelize.INTEGER,
                autoIncrement: true,
                primaryKey: true,
                allowNull: false
            },
            rateId: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: 'rates',
                    key: 'id'
                },
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE'
            },
            henTypeId: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: 'hen_types',
                    key: 'id'
                },
                onUpdate: 'CASCADE',
                onDelete: 'RESTRICT'
            },
            tentativeRate: {
                type: Sequelize.DECIMAL(10, 2),
                allowNull: false
            },
            avgWeightPerHen: {
                type: Sequelize.DECIMAL(10, 2),
                allowNull: false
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

        // Add composite unique constraint for rateId + henTypeId
        await queryInterface.addConstraint('rate_details', {
            fields: ['rateId', 'henTypeId'],
            type: 'unique',
            name: 'unique_rate_hentype'
        });

        // Add indexes for faster queries
        await queryInterface.addIndex('rate_details', ['rateId']);
        await queryInterface.addIndex('rate_details', ['henTypeId']);
    },

    async down(queryInterface, Sequelize) {
        // Drop rate_details table first (foreign key dependency)
        await queryInterface.dropTable('rate_details');
        // Then drop rates table
        await queryInterface.dropTable('rates');
    }
};
