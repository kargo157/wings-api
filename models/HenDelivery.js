const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const HenDelivery = sequelize.define('HenDelivery', {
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
    quantity: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
            min: 0
        }
    },
    totalWeightKg: {
        type: DataTypes.FLOAT,
        allowNull: true,
        validate: {
            min: 0
        }
    },
    amountReceived: {
        type: DataTypes.FLOAT,
        allowNull: true,
        validate: {
            min: 0
        }
    },
    paymentMethod: {
        type: DataTypes.STRING,
        allowNull: true,
        validate: {
            isIn: [['cash', 'card', 'upi', 'bank-transfer', 'credit']]
        }
    },
    deliveryDate: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
    }
}, {
    tableName: 'hen_deliveries',
    timestamps: true
});

module.exports = HenDelivery;
