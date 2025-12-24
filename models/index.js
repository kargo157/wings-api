const sequelize = require('../config/database');

// Import all models
const User = require('./User');
const Vehicle = require('./Vehicle');
const PoultryFarm = require('./PoultryFarm');
const HenType = require('./HenType');
const Shop = require('./Shop');
const ShopOrder = require('./ShopOrder');
const ShopOrderDetail = require('./ShopOrderDetail');
const HenDelivery = require('./HenDelivery');

// Define associations

// Shop <-> ShopOrder
Shop.hasMany(ShopOrder, {
    foreignKey: 'shopId',
    as: 'orders'
});
ShopOrder.belongsTo(Shop, {
    foreignKey: 'shopId',
    as: 'shop'
});

// Vehicle <-> ShopOrder
Vehicle.hasMany(ShopOrder, {
    foreignKey: 'assignedVehicleId',
    as: 'orders'
});
ShopOrder.belongsTo(Vehicle, {
    foreignKey: 'assignedVehicleId',
    as: 'vehicle'
});

// ShopOrder <-> ShopOrderDetail
ShopOrder.hasMany(ShopOrderDetail, {
    foreignKey: 'orderId',
    as: 'orderDetails'
});
ShopOrderDetail.belongsTo(ShopOrder, {
    foreignKey: 'orderId',
    as: 'order'
});

// ShopOrder <-> HenDelivery
ShopOrder.hasMany(HenDelivery, {
    foreignKey: 'orderId',
    as: 'deliveries'
});
HenDelivery.belongsTo(ShopOrder, {
    foreignKey: 'orderId',
    as: 'order'
});

// Export all models and sequelize instance
module.exports = {
    sequelize,
    User,
    Vehicle,
    PoultryFarm,
    HenType,
    Shop,
    ShopOrder,
    ShopOrderDetail,
    HenDelivery
};
