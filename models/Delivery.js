const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const { setEnumCaseInsensitive } = require('../utils/modelHelpers');

const Delivery = sequelize.define(
  'Delivery',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    status: {
      type: DataTypes.ENUM(
        'Planned',
        'Out For Delivery',
        'Completed',
        'Cancelled'
      ),
      allowNull: false,
      defaultValue: 'Planned',
    },
    deliveryDate: {
      type: DataTypes.DATE,
      allowNull: true,
      defaultValue: DataTypes.NOW,
    },
    startedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    completedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    vehicleId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'vehicles',
        key: 'id',
      },
    },
    driverId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id',
      },
    },
    totalShopOrderIds: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: [],
    },
    totalPoultryOrderIds: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: [],
    },
    totalPlannedHens: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    totalDeliveredHens: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    totalPlannedWeight: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
    totalActualWeight: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
    amountReceived: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
      defaultValue: 0.0,
    },
    paymentMethod: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    paymentDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    henDeliveries: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: [],
    },
    totalSinkageWeight: {
      type: DataTypes.VIRTUAL,
      get() {
        const planned = parseFloat(
          this.getDataValue('totalPlannedWeight') || 0
        );
        const actual = parseFloat(this.getDataValue('totalActualWeight') || 0);
        return (planned - actual).toFixed(2);
      },
    },
    totalSinkagePercent: {
      type: DataTypes.VIRTUAL,
      get() {
        const planned = parseFloat(
          this.getDataValue('totalPlannedWeight') || 0
        );
        const actual = parseFloat(this.getDataValue('totalActualWeight') || 0);
        if (planned > 0) {
          return (((planned - actual) / planned) * 100).toFixed(2);
        }
        return null;
      },
    },
  },
  {
    tableName: 'deliveries',
    timestamps: true,
  }
);

module.exports = Delivery;
