const sequelize = require('../config/database');

// Import all models
const User = require('./User');
const Vehicle = require('./Vehicle');
const PoultryFarm = require('./PoultryFarm');
const HenType = require('./HenType');
const Shop = require('./Shop');
const ShopOrder = require('./ShopOrder');
const Delivery = require('./Delivery');
const DeliveryLineItem = require('./DeliveryLineItem');
const PoultryOrder = require('./PoultryOrder');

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
ShopOrder.belongsTo(Delivery, {
  foreignKey: 'deliveryId',
  as: 'delivery',
});
Delivery.hasOne(ShopOrder, {
  foreignKey: 'deliveryId',
  as: 'shopOrder',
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

// NEW ASSOCIATIONS FOR HUB-AND-SPOKE DISTRIBUTION

// ShopOrder <-> DeliveryLineItem (1:Many)
ShopOrder.hasMany(DeliveryLineItem, {
  foreignKey: 'shopOrderId',
  as: 'deliveryLineItems',
});
DeliveryLineItem.belongsTo(ShopOrder, {
  foreignKey: 'shopOrderId',
  as: 'shopOrder',
});

// Delivery <-> DeliveryLineItem (1:Many)
Delivery.hasMany(DeliveryLineItem, {
  foreignKey: 'deliveryId',
  as: 'lineItems',
  onDelete: 'CASCADE',
});
DeliveryLineItem.belongsTo(Delivery, {
  foreignKey: 'deliveryId',
  as: 'delivery',
});

// Delivery <-> Vehicle (M:1)
Delivery.belongsTo(Vehicle, {
  foreignKey: 'vehicleId',
  as: 'vehicle',
});
Vehicle.hasMany(Delivery, {
  foreignKey: 'vehicleId',
  as: 'deliveries',
});

// Delivery <-> User (Driver) (M:1)
Delivery.belongsTo(User, {
  foreignKey: 'driverId',
  as: 'driver',
});
User.hasMany(Delivery, {
  foreignKey: 'driverId',
  as: 'drivenDeliveries',
});

// PoultryOrder <-> Delivery (M:1)
PoultryOrder.belongsTo(Delivery, {
  foreignKey: 'deliveryId',
  as: 'delivery',
});
Delivery.hasMany(PoultryOrder, {
  foreignKey: 'deliveryId',
  as: 'poultryOrders',
});

// ShopOrder <-> User (Handler) (M:1)
ShopOrder.belongsTo(User, {
  foreignKey: 'handledByUserId',
  as: 'handler',
});
User.hasMany(ShopOrder, {
  foreignKey: 'handledByUserId',
  as: 'handledOrders',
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
  DeliveryLineItem,
  PoultryOrder,
};
