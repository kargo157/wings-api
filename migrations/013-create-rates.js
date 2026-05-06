'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        // This migration was previously named 011-create-rates.js and already ran in production.
        // All operations use IF NOT EXISTS so this is safe to re-run.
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
        }, { ifNotExists: true });

        // Add index on date (ignore if already exists)
        try { await queryInterface.addIndex('rates', ['date']); } catch (_) { /* index may already exist */ }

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
        }, { ifNotExists: true });

        // Add composite unique constraint (ignore if already exists)
        try {
            await queryInterface.addConstraint('rate_details', {
                fields: ['rateId', 'henTypeId'],
                type: 'unique',
                name: 'unique_rate_hentype'
            });
        } catch (_) { /* constraint may already exist */ }

        // Add indexes (ignore if already exist)
        try { await queryInterface.addIndex('rate_details', ['rateId']); } catch (_) { /* index may already exist */ }
        try { await queryInterface.addIndex('rate_details', ['henTypeId']); } catch (_) { /* index may already exist */ }
    },

    async down(queryInterface, Sequelize) {
        // Drop rate_details table first (foreign key dependency)
        await queryInterface.dropTable('rate_details');
        // Then drop rates table
        await queryInterface.dropTable('rates');
    }
};
