const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const { setEnumCaseInsensitive } = require('../utils/modelHelpers');

const Delivery = sequelize.define('Delivery', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
    },
    orderId: {
        type: DataTypes.UUID,
        allowNull: true,
    },
    henDeliveries: {
        type: DataTypes.JSON,
        allowNull: true,
        defaultValue: [],
    },
    deliveryDate: {
        type: DataTypes.DATE,
        allowNull: true,
        defaultValue: DataTypes.NOW,
    },
    status: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: 'Completed',
    },
}, {
    tableName: 'deliveries',
    timestamps: true,
});

module.exports = Delivery;
