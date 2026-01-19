const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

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
        defaultValue: 'ordered',
        validate: {
            isIn: [['ordered', 'out for delivery', 'cancelled', 'delivered']],
        },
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
        type: DataTypes.STRING,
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
}, {
    tableName: 'shop_orders',
    timestamps: true,
    paranoid: true,
});

module.exports = ShopOrder;
