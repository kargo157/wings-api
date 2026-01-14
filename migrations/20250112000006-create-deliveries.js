'use strict';

/**
 * Migration: Create Deliveries Table
 */

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('deliveries', {
            id: {
                type: Sequelize.UUID,
                defaultValue: Sequelize.UUIDV4,
                primaryKey: true,
                allowNull: false
            },
            henDeliveries: {
                type: Sequelize.JSON,
                allowNull: true,
                defaultValue: '[]'
            },
            amountReceived: {
                type: Sequelize.DECIMAL(10, 2),
                allowNull: true,
                defaultValue: 0.00
            },
            paymentMethod: {
                type: Sequelize.STRING(50),
                allowNull: true
            },
            deliveryDate: {
                type: Sequelize.DATE,
                allowNull: true,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
            },
            status: {
                type: Sequelize.STRING(50),
                allowNull: false,
                defaultValue: 'Completed'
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
        await queryInterface.addIndex('deliveries', ['status'], {
            name: 'deliveries_status_idx'
        });

        await queryInterface.addIndex('deliveries', ['deliveryDate'], {
            name: 'deliveries_delivery_date_idx'
        });
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.dropTable('deliveries');
    }
};
