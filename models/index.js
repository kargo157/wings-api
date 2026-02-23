const sequelize = require('../config/database');

// Import all models
const User = require('./User');
const Vehicle = require('./Vehicle');
const PoultryFarm = require('./PoultryFarm');
const HenType = require('./HenType');
const Shop = require('./Shop');
const ShopOrder = require('./ShopOrder');
const Delivery = require('./Delivery');
const PoultryOrder = require('./PoultryOrder');
const Collection = require('./Collection');

// Define associations

// Shop <-> ShopOrder
Shop.hasMany(ShopOrder, {
    foreignKey: 'shopId',
    as: 'orders',
});
ShopOrder.belongsTo(Shop, {
    foreignKey: 'shopId',
    as: 'shop',
});

// Vehicle <-> ShopOrder
// Note: assignedVehicleId references vehicleId (unique field), not the primary key
Vehicle.hasMany(ShopOrder, {
    foreignKey: 'assignedVehicleId',
    as: 'orders',
});
ShopOrder.belongsTo(Vehicle, {
    foreignKey: 'assignedVehicleId',
    as: 'vehicle',
});

// ShopOrder <-> Delivery
ShopOrder.hasOne(Delivery, {
    foreignKey: 'orderId',
    as: 'delivery',
});
Delivery.belongsTo(ShopOrder, {
    foreignKey: 'orderId',
    as: 'order',
});

// PoultryFarm <-> PoultryOrder
PoultryFarm.hasMany(PoultryOrder, {
    foreignKey: 'poultryFarmId',
    as: 'poultryOrders',
});
PoultryOrder.belongsTo(PoultryFarm, {
    foreignKey: 'poultryFarmId',
    as: 'poultryFarm',
});

// Vehicle <-> PoultryOrder
Vehicle.hasMany(PoultryOrder, {
    foreignKey: 'vehicleId',
    as: 'poultryOrders',
});
PoultryOrder.belongsTo(Vehicle, {
    foreignKey: 'vehicleId',
    as: 'vehicle',
});

// Driver associations
User.hasMany(PoultryOrder, {
    foreignKey: 'driverId',
    as: 'poultryOrders',
});
PoultryOrder.belongsTo(User, {
    foreignKey: 'driverId',
    as: 'driver',
});

User.hasMany(ShopOrder, {
    foreignKey: 'driverId',
    as: 'shopOrders',
});
ShopOrder.belongsTo(User, {
    foreignKey: 'driverId',
    as: 'driver',
});

// Collection associations
// A shop order can have many collection records (partial payments supported)
ShopOrder.hasMany(Collection, {
    foreignKey: 'orderId',
    as: 'collections',
});
Collection.belongsTo(ShopOrder, {
    foreignKey: 'orderId',
    as: 'order',
});

// Collection -> Shop (direct reference for shop-level reports)
Shop.hasMany(Collection, {
    foreignKey: 'shopId',
    as: 'collections',
});
Collection.belongsTo(Shop, {
    foreignKey: 'shopId',
    as: 'shop',
});

// Collection -> User (collection agent who collected)
User.hasMany(Collection, {
    foreignKey: 'collectedById',
    as: 'collections',
});
Collection.belongsTo(User, {
    foreignKey: 'collectedById',
    as: 'collectedBy',
});

// Collection -> Vehicle (when collected from a vehicle driver)
Vehicle.hasMany(Collection, {
    foreignKey: 'vehicleId',
    as: 'collections',
});
Collection.belongsTo(Vehicle, {
    foreignKey: 'vehicleId',
    as: 'vehicle',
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
    Delivery,
    PoultryOrder,
    Collection,
};
