const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const { setEnumCaseInsensitive } = require('../utils/modelHelpers');

const ShopOrder = sequelize.define('ShopOrder', {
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
    poultryOrderCode: {
        type: DataTypes.STRING,
        allowNull: true,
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
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: 'Approve',
        set: setEnumCaseInsensitive('status'),
    },
    orderDate: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
    },
    assignedVehicleId: {
        type: DataTypes.INTEGER,
        allowNull: true,
    },
    driverId: {
        type: DataTypes.INTEGER,
        allowNull: true,
    },
    deliveredAt: {
        type: DataTypes.DATE,
        allowNull: true,
    },

    shopId: {
        type: DataTypes.INTEGER,
        allowNull: true,
    },

    amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true,
        defaultValue: 0.00,
    },
    orderDetails: {
        type: DataTypes.JSON,
        allowNull: true,
        defaultValue: [],
    },
    rateId: {
        type: DataTypes.INTEGER,
        allowNull: true,
    },
    henTypeId: {
        type: DataTypes.INTEGER,
        allowNull: true,
    },
    birdCount: {
        type: DataTypes.INTEGER,
        allowNull: true,
    },
}, {
    tableName: 'shop_orders',
    timestamps: true,
    paranoid: true,
});

module.exports = ShopOrder;
