'use strict';

/**
 * Migration: Create ShopOrders Table
 */

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('shop_orders', {
            orderId: {
                type: Sequelize.UUID,
                defaultValue: Sequelize.UUIDV4,
                primaryKey: true,
                allowNull: false
            },
            orderCode: {
                type: Sequelize.STRING(100),
                allowNull: false,
                unique: true
            },
            shopName: {
                type: Sequelize.STRING(100),
                allowNull: false
            },
            shopCode: {
                type: Sequelize.STRING(50),
                allowNull: false
            },
            status: {
                type: Sequelize.STRING(50),
                allowNull: false,
                defaultValue: 'Pending'
            },
            orderDate: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
            },
            scheduledDeliveryDate: {
                type: Sequelize.DATE,
                allowNull: true
            },
            assignedVehicleId: {
                type: Sequelize.STRING(50),
                allowNull: true
            },
            shopId: {
                type: Sequelize.INTEGER,
                allowNull: true,
                references: {
                    model: 'shops',
                    key: 'id'
                },
                onUpdate: 'CASCADE',
                onDelete: 'SET NULL'
            },
            deliveryId: {
                type: Sequelize.UUID,
                allowNull: true,
                references: {
                    model: 'deliveries',
                    key: 'id'
                },
                onUpdate: 'CASCADE',
                onDelete: 'SET NULL'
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
        await queryInterface.addIndex('shop_orders', ['orderCode'], {
            unique: true,
            name: 'shop_orders_order_code_unique'
        });

        await queryInterface.addIndex('shop_orders', ['shopId'], {
            name: 'shop_orders_shop_id_idx'
        });

        await queryInterface.addIndex('shop_orders', ['deliveryId'], {
            name: 'shop_orders_delivery_id_idx'
        });

        await queryInterface.addIndex('shop_orders', ['status'], {
            name: 'shop_orders_status_idx'
        });

        await queryInterface.addIndex('shop_orders', ['orderDate'], {
            name: 'shop_orders_order_date_idx'
        });
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.dropTable('shop_orders');
    }
};
