'use strict';

/**
 * Migration: Create ShopOrderDetails Table
 */

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('shop_order_details', {
            id: {
                type: Sequelize.INTEGER,
                primaryKey: true,
                autoIncrement: true,
                allowNull: false
            },
            orderId: {
                type: Sequelize.UUID,
                allowNull: false,
                references: {
                    model: 'shop_orders',
                    key: 'orderId'
                },
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE'
            },
            henType: {
                type: Sequelize.STRING(100),
                allowNull: false
            },
            birdCount: {
                type: Sequelize.INTEGER,
                allowNull: true,
                defaultValue: 0
            },
            weightKg: {
                type: Sequelize.FLOAT,
                allowNull: true,
                defaultValue: 0.0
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
        await queryInterface.addIndex('shop_order_details', ['orderId'], {
            name: 'shop_order_details_order_id_idx'
        });

        await queryInterface.addIndex('shop_order_details', ['henType'], {
            name: 'shop_order_details_hen_type_idx'
        });
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.dropTable('shop_order_details');
    }
};
