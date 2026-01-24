'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('shop_orders', {
      orderId: {
        type: Sequelize.UUID,
        primaryKey: true,
        defaultValue: Sequelize.UUIDV4,
        allowNull: false,
      },
      orderCode: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true,
      },
      shopName: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      shopCode: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      status: {
        type: Sequelize.ENUM(
          'Ordered',
          'Out For Delivery',
          'Cancelled',
          'Delivered'
        ),
        allowNull: false,
        defaultValue: 'Ordered',
      },
      orderDate: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      scheduledDeliveryDate: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      assignedVehicleId: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      shopId: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: 'shops',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      deliveryId: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'deliveries',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      orderDetails: {
        type: Sequelize.JSON,
        allowNull: true,
        defaultValue: [],
      },
      henQuantity: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 1,
      },
      deliveredQuantity: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      deliveredWeight: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
      },
      poultryOrderIds: {
        type: Sequelize.JSON,
        allowNull: true,
        defaultValue: [],
      },
      deliveredAt: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      handledByUserId: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: 'users',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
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
      deletedAt: {
        type: Sequelize.DATE,
        allowNull: true,
      },
    });

    await queryInterface.addIndex('shop_orders', ['orderCode'], {
      unique: true,
    });
    await queryInterface.addIndex('shop_orders', ['shopId']);
    await queryInterface.addIndex('shop_orders', ['status']);
    await queryInterface.addIndex('shop_orders', ['deliveredWeight']);
    await queryInterface.addIndex('shop_orders', ['handledByUserId']);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('shop_orders');
  },
};
