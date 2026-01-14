const sequelize = require('../config/database');

// Import all models
const User = require('./User');
const Vehicle = require('./Vehicle');
const PoultryFarm = require('./PoultryFarm');
const HenType = require('./HenType');
const Shop = require('./Shop');
const ShopOrder = require('./ShopOrder');
const ShopOrderDetail = require('./ShopOrderDetail');
const Delivery = require('./Delivery');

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
// Note: assignedVehicleId references vehicleId (unique field), not the primary key
Vehicle.hasMany(ShopOrder, {
    foreignKey: 'assignedVehicleId',
    sourceKey: 'vehicleId',
    as: 'orders'
});
ShopOrder.belongsTo(Vehicle, {
    foreignKey: 'assignedVehicleId',
    targetKey: 'vehicleId',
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

// ShopOrder <-> Delivery
ShopOrder.belongsTo(Delivery, {
    foreignKey: 'deliveryId',
    as: 'delivery'
});
Delivery.hasOne(ShopOrder, {
    foreignKey: 'deliveryId',
    as: 'shopOrder'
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
    Delivery
};
