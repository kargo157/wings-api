'use strict';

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
            poultryOrderCode: {
                type: Sequelize.STRING,
                allowNull: true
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
                type: Sequelize.ENUM('Ordered', 'Out For Delivery', 'Cancelled', 'Delivered'),
                allowNull: false,
                defaultValue: 'Ordered'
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
                type: Sequelize.INTEGER,
                allowNull: true,
                references: {
                    model: 'vehicles',
                    key: 'id'
                },
                onUpdate: 'CASCADE',
                onDelete: 'SET NULL'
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
            orderDetails: {
                type: Sequelize.JSON,
                allowNull: true,
                defaultValue: '[]'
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

        await queryInterface.addIndex('shop_orders', ['orderCode'], { unique: true });
        await queryInterface.addIndex('shop_orders', ['shopId']);
        await queryInterface.addIndex('shop_orders', ['deliveryId']);
        await queryInterface.addIndex('shop_orders', ['status']);
        await queryInterface.addIndex('shop_orders', ['assignedVehicleId']);
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.dropTable('shop_orders');
    }
};
