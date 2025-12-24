const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ShopOrderDetail = sequelize.define('ShopOrderDetail', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    orderId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
            model: 'shop_orders',
            key: 'orderId'
        }
    },
    henType: {
        type: DataTypes.STRING,
        allowNull: false
    },
    birdCount: {
        type: DataTypes.INTEGER,
        allowNull: true,
        validate: {
            min: 0
        }
    },
    weightKg: {
        type: DataTypes.FLOAT,
        allowNull: true,
        validate: {
            min: 0
        }
    }
}, {
    tableName: 'shop_order_details',
    timestamps: true
});

module.exports = ShopOrderDetail;
