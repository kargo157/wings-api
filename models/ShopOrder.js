const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ShopOrder = sequelize.define('ShopOrder', {
    orderId: {
        type: DataTypes.STRING,
        primaryKey: true,
        allowNull: false
    },
    shopName: {
        type: DataTypes.STRING,
        allowNull: false
    },
    shopCode: {
        type: DataTypes.STRING,
        allowNull: false
    },
    status: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: 'Pending',
    },
    orderDate: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
    },
    scheduledDeliveryDate: {
        type: DataTypes.DATE,
        allowNull: true
    },
    assignedVehicleId: {
        type: DataTypes.STRING,
        allowNull: true
    },
    shopId: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    // Replaced separate columns and table with a single JSON structure
    deliveryData: {
        type: DataTypes.JSON,
        allowNull: true,
        defaultValue: {}
        // This will store: { henDeliveries: [...], amountReceived, paymentMethod, deliveryDate }
    }
}, {
    tableName: 'shop_orders',
    timestamps: true,
    paranoid: true // Soft delete
});

module.exports = ShopOrder;
