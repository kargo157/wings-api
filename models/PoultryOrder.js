const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const PoultryOrder = sequelize.define(
  'PoultryOrder',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    poultryOrderCode: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        notEmpty: true,
      },
    },
    date: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    poultryFarmId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'poultry_farms',
        key: 'id',
      },
    },
    poultryFarmName: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    vehicleId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'vehicles',
        key: 'id',
      },
    },
    registrationNumber: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    birds: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 1,
        isInt: true,
      },
    },
    totalWeight: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        min: 0.01,
      },
    },
    deliveredWeight: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
      validate: {
        min: 0,
      },
    },
    status: {
      type: DataTypes.ENUM(
        'Created',
        'Scheduled',
        'In Transit',
        'Delivered',
        'Settled',
        'Cancelled'
      ),
      allowNull: false,
      defaultValue: 'Created',
    },
    deliveryId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'deliveries',
        key: 'id',
      },
    },
    collectionStartedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    collectionCompletedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    deliveryStartedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    deliveryCompletedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    averageBirdWeight: {
      type: DataTypes.VIRTUAL,
      get() {
        const birds = this.getDataValue('birds');
        const totalWeight = this.getDataValue('totalWeight');
        if (birds && totalWeight && birds > 0) {
          return (parseFloat(totalWeight) / birds).toFixed(2);
        }
        return null;
      },
    },
    tentativePrice: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        min: 0,
      },
    },
    tentativeAmount: {
      type: DataTypes.VIRTUAL,
      get() {
        const totalWeight = this.getDataValue('totalWeight');
        const tentativePrice = this.getDataValue('tentativePrice');
        if (totalWeight && tentativePrice) {
          return (parseFloat(totalWeight) * parseFloat(tentativePrice)).toFixed(
            2
          );
        }
        return null;
      },
    },
    sinkagePercent: {
      type: DataTypes.VIRTUAL,
      get() {
        const totalWeight = this.getDataValue('totalWeight');
        const deliveredWeight = this.getDataValue('deliveredWeight');
        if (totalWeight && deliveredWeight && totalWeight > 0) {
          return (
            ((parseFloat(totalWeight) - parseFloat(deliveredWeight)) /
              parseFloat(totalWeight)) *
            100
          ).toFixed(2);
        }
        return null;
      },
    },
    sinkageAmount: {
      type: DataTypes.VIRTUAL,
      get() {
        const billingAmount = this.get('billingAmount');
        const sinkagePercent = this.get('sinkagePercent');
        if (billingAmount !== null && sinkagePercent !== null) {
          return (
            parseFloat(billingAmount) *
            (parseFloat(sinkagePercent) / 100)
          ).toFixed(2);
        }
        return null;
      },
    },
    billingPrice: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        min: 0,
      },
    },
    billingAmount: {
      type: DataTypes.VIRTUAL,
      get() {
        const totalWeight = this.getDataValue('totalWeight');
        const billingPrice = this.getDataValue('billingPrice');
        if (totalWeight && billingPrice) {
          return (parseFloat(totalWeight) * parseFloat(billingPrice)).toFixed(
            2
          );
        }
        return null;
      },
    },
    difference: {
      type: DataTypes.VIRTUAL,
      get() {
        const tentativeAmount = this.get('tentativeAmount');
        const billingAmount = this.get('billingAmount');
        if (tentativeAmount !== null && billingAmount !== null) {
          return (
            parseFloat(billingAmount) - parseFloat(tentativeAmount)
          ).toFixed(2);
        }
        return null;
      },
    },
    actualSinkageWeight: {
      type: DataTypes.VIRTUAL,
      get() {
        const total = parseFloat(this.getDataValue('totalWeight'));
        const delivered = parseFloat(this.getDataValue('deliveredWeight') || 0);
        return (total - delivered).toFixed(2);
      },
    },
    actualSinkagePercent: {
      type: DataTypes.VIRTUAL,
      get() {
        const total = parseFloat(this.getDataValue('totalWeight'));
        const delivered = parseFloat(this.getDataValue('deliveredWeight') || 0);
        if (total > 0) {
          return (((total - delivered) / total) * 100).toFixed(2);
        }
        return null;
      },
    },
  },
  {
    tableName: 'poultry_orders',
    timestamps: true,
  }
);

module.exports = PoultryOrder;
