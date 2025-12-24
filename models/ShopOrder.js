const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ShopOrder = sequelize.define('ShopOrder', {
    orderId: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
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
        defaultValue: 'pending',
        validate: {
            isIn: [['pending', 'scheduled', 'in-transit', 'delivered', 'cancelled']]
        }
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
        type: DataTypes.UUID,
        allowNull: true,
        references: {
            model: 'vehicles',
            key: 'vehicleId'
        }
    },
    shopId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'shops',
            key: 'id'
        }
    }
}, {
    tableName: 'shop_orders',
    timestamps: true,
    paranoid: true // Soft delete
});

module.exports = ShopOrder;
