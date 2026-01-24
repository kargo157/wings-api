const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const DeliveryLineItem = sequelize.define(
  'DeliveryLineItem',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },

    deliveryId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'deliveries',
        key: 'id',
      },
    },

    shopOrderId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'shop_orders',
        key: 'orderId',
      },
    },

    stopSequence: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 1,
        isInt: true,
      },
      comment: 'Order of stops (1, 2, 3...)',
    },

    plannedHenCount: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 1,
        isInt: true,
      },
      comment: 'Planned number of hens for this stop',
    },

    plannedWeight: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        min: 0.01,
      },
      comment: 'Planned weight for this stop',
    },

    actualHenCount: {
      type: DataTypes.INTEGER,
      allowNull: true,
      validate: {
        min: 0,
        isInt: true,
      },
      comment: 'Actual hens delivered to this stop',
    },

    actualWeight: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
      validate: {
        min: 0,
      },
      comment: 'Actual weight delivered to this stop',
    },

    deliveredAt: {
      type: DataTypes.DATE,
      allowNull: true,
      comment: 'When delivery was completed at this stop',
    },

    status: {
      type: DataTypes.ENUM('Pending', 'In Transit', 'Delivered', 'Returned'),
      allowNull: false,
      defaultValue: 'Pending',
    },

    weightVariance: {
      type: DataTypes.VIRTUAL,
      get() {
        const planned = parseFloat(this.getDataValue('plannedWeight'));
        const actual = parseFloat(this.getDataValue('actualWeight') || 0);
        return (actual - planned).toFixed(2);
      },
    },

    weightVariancePercent: {
      type: DataTypes.VIRTUAL,
      get() {
        const planned = parseFloat(this.getDataValue('plannedWeight'));
        const actual = parseFloat(this.getDataValue('actualWeight') || 0);
        if (planned > 0) {
          return (((actual - planned) / planned) * 100).toFixed(2);
        }
        return null;
      },
    },
  },
  {
    tableName: 'delivery_line_items',
    timestamps: true,
  }
);

module.exports = DeliveryLineItem;
