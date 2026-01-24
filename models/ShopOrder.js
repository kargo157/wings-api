const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const { setEnumCaseInsensitive } = require('../utils/modelHelpers');

const ShopOrder = sequelize.define(
  'ShopOrder',
  {
    orderId: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
      allowNull: false,
    },
    orderCode: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    shopName: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    shopCode: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM(
        'Ordered',
        'Out For Delivery',
        'Cancelled',
        'Delivered'
      ),
      allowNull: false,
      defaultValue: 'Ordered',
      set: setEnumCaseInsensitive('status'),
    },
    orderDate: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    scheduledDeliveryDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    assignedVehicleId: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    shopId: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    deliveryId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    orderDetails: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: [],
    },
    henQuantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
      validate: {
        min: 1,
        isInt: true,
      },
    },
    plannedWeight: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
      validate: {
        min: 0,
      },
      defaultValue: 0,
    },
    deliveredQuantity: {
      type: DataTypes.INTEGER,
      allowNull: true,
      validate: {
        min: 0,
        isInt: true,
      },
    },
    deliveredWeight: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
      validate: {
        min: 0,
      },
    },
    poultryOrderIds: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: [],
    },
    deliveredAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    handledByUserId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id',
      },
    },
    averageHenWeight: {
      type: DataTypes.VIRTUAL,
      get() {
        const weight = this.getDataValue('deliveredWeight');
        const qty = this.getDataValue('deliveredQuantity');
        if (weight && qty && qty > 0) {
          return (parseFloat(weight) / qty).toFixed(2);
        }
        return null;
      },
    },
  },
  {
    tableName: 'shop_orders',
    timestamps: true,
    paranoid: true,
  }
);

module.exports = ShopOrder;
