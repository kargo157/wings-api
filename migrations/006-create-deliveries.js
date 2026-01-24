'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('deliveries', {
      id: {
        type: Sequelize.UUID,
        primaryKey: true,
        defaultValue: Sequelize.UUIDV4,
        allowNull: false,
      },
      status: {
        type: Sequelize.ENUM(
          'Planned',
          'Out For Delivery',
          'Completed',
          'Cancelled'
        ),
        allowNull: false,
        defaultValue: 'Planned',
      },
      deliveryDate: {
        type: Sequelize.DATE,
        allowNull: true,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      startedAt: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      completedAt: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      vehicleId: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: 'vehicles',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      driverId: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: 'users',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      totalShopOrderIds: {
        type: Sequelize.JSON,
        allowNull: true,
        defaultValue: [],
      },
      totalPoultryOrderIds: {
        type: Sequelize.JSON,
        allowNull: true,
        defaultValue: [],
      },
      totalPlannedHens: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      totalDeliveredHens: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      totalPlannedWeight: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
      },
      totalActualWeight: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
      },
      amountReceived: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
        defaultValue: 0.0,
      },
      paymentMethod: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      paymentDate: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      henDeliveries: {
        type: Sequelize.JSON,
        allowNull: true,
        defaultValue: [],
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

    await queryInterface.addIndex('deliveries', ['vehicleId']);
    await queryInterface.addIndex('deliveries', ['driverId']);
    await queryInterface.addIndex('deliveries', ['status']);
    await queryInterface.addIndex('deliveries', ['deliveryDate']);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('deliveries');
  },
};
