'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('delivery_line_items', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      deliveryId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'deliveries',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      shopOrderId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'shop_orders',
          key: 'orderId',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      stopSequence: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      plannedHenCount: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      plannedWeight: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
      },
      actualHenCount: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      actualWeight: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
      },
      deliveredAt: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      status: {
        type: Sequelize.ENUM('Pending', 'In Transit', 'Delivered', 'Returned'),
        allowNull: false,
        defaultValue: 'Pending',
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

    await queryInterface.addIndex('delivery_line_items', ['deliveryId']);
    await queryInterface.addIndex('delivery_line_items', ['shopOrderId']);
    await queryInterface.addIndex('delivery_line_items', ['stopSequence']);
    await queryInterface.addIndex('delivery_line_items', ['status']);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('delivery_line_items');
  },
};
