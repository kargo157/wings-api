const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

/**
 * Link between a ShopOrder and one of the PoultryOrders that supplied it.
 *
 * A poultry order carries a single hen type, so a shop order spanning several
 * hen types holds one link per type. henTypeId/poultryOrderCode are copied from
 * the poultry order — never accepted from request bodies.
 */
const ShopOrderPoultryOrder = sequelize.define('ShopOrderPoultryOrder', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    shopOrderId: {
        type: DataTypes.UUID,
        allowNull: false,
    },
    poultryOrderId: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },
    poultryOrderCode: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    henTypeId: {
        type: DataTypes.INTEGER,
        allowNull: true,
    },
    birdCount: {
        type: DataTypes.INTEGER,
        allowNull: true,
    },
    weightKg: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true,
    },
    // What this poultry order contributed to the shop order's bill. The shop
    // order's own `amount` is the sum of these across its links, so revenue can
    // be aggregated per poultry order without double counting.
    amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true,
    },
    isPrimary: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
    },
}, {
    tableName: 'shop_order_poultry_orders',
    timestamps: true,
});

module.exports = ShopOrderPoultryOrder;
