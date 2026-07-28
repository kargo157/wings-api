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
const DeliveryExpense = require('./DeliveryExpense');
const Rate = require('./Rate');
const RateDetail = require('./RateDetail');
const RateName = require('./RateName');
const DriverSettlement = require('./DriverSettlement');
const Zone = require('./Zone');
const ShopOrderPoultryOrder = require('./ShopOrderPoultryOrder');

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

// HenType <-> PoultryOrder
HenType.hasMany(PoultryOrder, {
    foreignKey: 'henTypeId',
    as: 'poultryOrders',
});
PoultryOrder.belongsTo(HenType, {
    foreignKey: 'henTypeId',
    as: 'henType',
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

// Collection -> User (the driver who made the payment)
Collection.belongsTo(User, {
    foreignKey: 'driverId',
    as: 'driver',
});

// ShopOrder <-> Collection (optional: set when collected during delivery)
ShopOrder.hasMany(Collection, {
    foreignKey: 'orderId',
    as: 'collectionRecords',
});
Collection.belongsTo(ShopOrder, {
    foreignKey: 'orderId',
    as: 'order',
});


// ShopOrder <-> PoultryOrder (many-to-many; one link per hen type supplied)
// shop_orders.poultryOrderCode still holds the primary link so existing
// single-poultry-order queries and reports are unaffected.
ShopOrder.hasMany(ShopOrderPoultryOrder, {
    foreignKey: 'shopOrderId',
    as: 'poultryOrderLinks',
    onDelete: 'CASCADE',
});
ShopOrderPoultryOrder.belongsTo(ShopOrder, {
    foreignKey: 'shopOrderId',
    as: 'shopOrder',
});

PoultryOrder.hasMany(ShopOrderPoultryOrder, {
    foreignKey: 'poultryOrderId',
    as: 'shopOrderLinks',
    onDelete: 'CASCADE',
});
ShopOrderPoultryOrder.belongsTo(PoultryOrder, {
    foreignKey: 'poultryOrderId',
    as: 'poultryOrder',
});

ShopOrderPoultryOrder.belongsTo(HenType, {
    foreignKey: 'henTypeId',
    as: 'henType',
});

ShopOrder.belongsToMany(PoultryOrder, {
    through: ShopOrderPoultryOrder,
    foreignKey: 'shopOrderId',
    otherKey: 'poultryOrderId',
    as: 'poultryOrders',
});
PoultryOrder.belongsToMany(ShopOrder, {
    through: ShopOrderPoultryOrder,
    foreignKey: 'poultryOrderId',
    otherKey: 'shopOrderId',
    as: 'shopOrders',
});

// PoultryOrder <-> DeliveryExpense (one-to-one via unique FK)
PoultryOrder.hasOne(DeliveryExpense, {
    foreignKey: 'poultryOrderId',
    as: 'expense',
});
DeliveryExpense.belongsTo(PoultryOrder, {
    foreignKey: 'poultryOrderId',
    as: 'poultryOrder',
});

// Vehicle <-> DeliveryExpense
Vehicle.hasMany(DeliveryExpense, {
    foreignKey: 'vehicleId',
    as: 'deliveryExpenses',
});
DeliveryExpense.belongsTo(Vehicle, {
    foreignKey: 'vehicleId',
    as: 'vehicle',
});

// User (driver) <-> DeliveryExpense
User.hasMany(DeliveryExpense, {
    foreignKey: 'driverId',
    as: 'deliveryExpenses',
});
DeliveryExpense.belongsTo(User, {
    foreignKey: 'driverId',
    as: 'driver',
});

// ShopOrder <-> Rate (linked rate for pricing)
Rate.hasMany(ShopOrder, {
    foreignKey: 'rateId',
    as: 'shopOrders',
});
ShopOrder.belongsTo(Rate, {
    foreignKey: 'rateId',
    as: 'rate',
});

// ShopOrder <-> HenType (for bird weight calculation)
HenType.hasMany(ShopOrder, {
    foreignKey: 'henTypeId',
    as: 'shopOrders',
});
ShopOrder.belongsTo(HenType, {
    foreignKey: 'henTypeId',
    as: 'henType',
});

// Rate <-> RateDetail
Rate.hasMany(RateDetail, {
    foreignKey: 'rateId',
    as: 'rateDetails',
});
RateDetail.belongsTo(Rate, {
    foreignKey: 'rateId',
    as: 'rate',
});

// HenType <-> RateDetail
HenType.hasMany(RateDetail, {
    foreignKey: 'henTypeId',
    as: 'rateDetails',
});
RateDetail.belongsTo(HenType, {
    foreignKey: 'henTypeId',
    as: 'henType',
});

// User (driver) <-> DriverSettlement (day-end cash handover)
User.hasMany(DriverSettlement, {
    foreignKey: 'driverId',
    as: 'settlements',
});
DriverSettlement.belongsTo(User, {
    foreignKey: 'driverId',
    as: 'driver',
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
    DeliveryExpense,
    Rate,
    RateDetail,
    RateName,
    DriverSettlement,
    Zone,
    ShopOrderPoultryOrder,
};
