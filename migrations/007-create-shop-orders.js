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
                type: Sequelize.STRING(50),
                allowNull: false,
                defaultValue: 'Approve'
            },
            orderDate: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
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
            deliveredAt: {
                type: Sequelize.DATE,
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
            amount: {
                type: Sequelize.DECIMAL(10, 2),
                allowNull: true,
                defaultValue: 0.00
            },
            // Rate & Hen Type Links
            rateId: {
                type: Sequelize.INTEGER,
                allowNull: true,
                references: {
                    model: 'rates',
                    key: 'id'
                },
                onUpdate: 'CASCADE',
                onDelete: 'SET NULL'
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
            birdCount: {
                type: Sequelize.INTEGER,
                allowNull: true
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
        await queryInterface.addIndex('shop_orders', ['assignedVehicleId']);
        await queryInterface.addIndex('shop_orders', ['rateId'], { name: 'shop_orders_rate_id_idx' });
        await queryInterface.addIndex('shop_orders', ['henTypeId'], { name: 'shop_orders_hen_type_id_idx' });
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.dropTable('shop_orders');
    }
};
