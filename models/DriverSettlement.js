const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const DriverSettlement = sequelize.define('DriverSettlement', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
    },

    // FK: the driver handing over collected cash
    driverId: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },

    settlementDate: {
        type: DataTypes.DATEONLY,
        allowNull: false,
        defaultValue: DataTypes.NOW,
    },

    amountSettled: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        validate: { min: 0.01 },
    },

    notes: {
        type: DataTypes.TEXT,
        allowNull: true,
    },
}, {
    tableName: 'driver_settlements',
    timestamps: true,
});

module.exports = DriverSettlement;
