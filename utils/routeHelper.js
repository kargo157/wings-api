/**
 * Route Helper
 * Functions for delivery route planning and optimization
 */

const {
  Delivery,
  DeliveryLineItem,
  ShopOrder,
  PoultryOrder,
  Vehicle,
} = require('../models');
const {
  aggregateLineItemWeights,
  validateVehicleCapacity,
} = require('./weightValidator');
const ApiError = require('./ApiError');

/**
 * Validate route before creation
 */
const validateRoute = async (vehicleOrId, lineItems) => {
  // If first arg is an array, it's a developer error (old signature used by mistake)
  if (Array.isArray(vehicleOrId)) {
    throw new ApiError(500, 'Invalid argument passed to validateRoute: first argument must be vehicle ID or instance, not an array');
  }

  // Get vehicle
  let vehicle;
  if (vehicleOrId && typeof vehicleOrId === 'object' && vehicleOrId.registrationNumber) {
    vehicle = vehicleOrId;
  } else {
    vehicle = await Vehicle.findByPk(vehicleOrId);
  }

  if (!vehicle) {
    throw new ApiError(404, 'Vehicle not found');
  }

  // Check for duplicate shops
  const shopOrderIds = lineItems.map((item) => item.shopOrderId);
  const uniqueShops = new Set(shopOrderIds);
  if (uniqueShops.size !== shopOrderIds.length) {
    throw new ApiError(
      400,
      'Cannot deliver to same shop multiple times in one route'
    );
  }

  // Calculate totals
  const totals = aggregateLineItemWeights(lineItems);

  // Validate capacity
  const capacityCheck = validateVehicleCapacity(
    totals.totalPlanned,
    vehicle.henCapacity
  );
  if (!capacityCheck.valid) {
    throw new ApiError(400, capacityCheck.error);
  }

  // Verify all shops exist
  const shopIds = [];
  for (const item of lineItems) {
    const shopOrder = await ShopOrder.findByPk(item.shopOrderId);
    if (!shopOrder) {
      throw new ApiError(404, `Shop order not found: ${item.shopOrderId}`);
    }
    if (!shopIds.includes(shopOrder.shopId)) {
      shopIds.push(shopOrder.shopId);
    }
  }

  return {
    valid: true,
    vehicle,
    totals,
    shops: shopIds,
  };
};

/**
 * Create delivery with line items
 */
const createDeliveryRoute = async (vehicleId, driverId, lineItems) => {
  // Validate route
  const validation = await validateRoute(vehicleId, lineItems);

  // Create delivery
  const delivery = await Delivery.create({
    vehicleId,
    driverId,
    status: 'Planned',
    totalPlannedHens: lineItems.reduce(
      (sum, item) => sum + item.plannedHenCount,
      0
    ),
    totalPlannedWeight: validation.totals.totalPlanned,
    totalShopOrderIds: lineItems.map((item) => item.shopOrderId),
  });

  // Create line items
  for (const item of lineItems) {
    await DeliveryLineItem.create({
      deliveryId: delivery.id,
      shopOrderId: item.shopOrderId,
      stopSequence: item.stopSequence,
      plannedHenCount: item.plannedHenCount,
      plannedWeight: item.plannedWeight,
      status: 'Pending',
    });
  }

  return delivery;
};

/**
 * Update route totals (called after deliveries at each stop)
 */
const updateRouteTotals = async (deliveryId) => {
  const lineItems = await DeliveryLineItem.findAll({
    where: { deliveryId },
  });

  const totals = aggregateLineItemWeights(lineItems);

  const delivery = await Delivery.findByPk(deliveryId);
  await delivery.update({
    totalDeliveredHens: lineItems.reduce(
      (sum, item) => sum + (item.actualHenCount || 0),
      0
    ),
    totalActualWeight: totals.totalActual || null,
  });

  return delivery;
};

/**
 * Get route summary
 */
const getRouteSummary = async (deliveryOrId) => {
  let deliveryId = deliveryOrId;
  if (deliveryOrId && typeof deliveryOrId === 'object' && deliveryOrId.id) {
    deliveryId = deliveryOrId.id;
  }

  const delivery = await Delivery.findByPk(deliveryId, {
    include: [
      {
        association: 'vehicle',
        attributes: ['id', 'registrationNumber', 'vehicleType', 'henCapacity'],
      },
      {
        association: 'driver',
        attributes: ['id', 'firstName', 'lastName'],
      },
      {
        association: 'lineItems',
        include: [
          {
            association: 'shopOrder',
            attributes: ['orderId', 'shopName', 'shopCode'],
          },
        ],
      },
    ],
  });

  if (!delivery) {
    throw new ApiError(404, 'Delivery not found');
  }

  return {
    deliveryId: delivery.id,
    status: delivery.status,
    vehicle: delivery.vehicle,
    driver: delivery.driver,
    totalPlannedHens: delivery.totalPlannedHens,
    totalDeliveredHens: delivery.totalDeliveredHens,
    totalPlannedWeight: delivery.totalPlannedWeight,
    totalActualWeight: delivery.totalActualWeight,
    stops: delivery.lineItems.map((item) => ({
      sequence: item.stopSequence,
      shop: item.shopOrder.shopName,
      shopCode: item.shopOrder.shopCode,
      plannedHens: item.plannedHenCount,
      plannedWeight: item.plannedWeight,
      deliveredHens: item.actualHenCount,
      deliveredWeight: item.actualWeight,
      status: item.status,
    })),
  };
};

module.exports = {
  validateRoute,
  createDeliveryRoute,
  updateRouteTotals,
  getRouteSummary,
};
