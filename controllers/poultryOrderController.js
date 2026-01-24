const { PoultryOrder, PoultryFarm, Vehicle, sequelize } = require('../models');
const catchAsync = require('../utils/catchAsync');
const ApiError = require('../utils/ApiError');

/**
 * Helper to transform DB poultry order object to API response format
 */
const transformPoultryOrderResponse = (order) => {
  const plainOrder = order.get({ plain: true });

  return {
    id: plainOrder.id,
    poultryOrderCode: plainOrder.poultryOrderCode,
    date: plainOrder.date,
    poultryFarmId: plainOrder.poultryFarmId,
    poultryFarmName: plainOrder.poultryFarmName,
    vehicleId: plainOrder.vehicleId,
    registrationNumber: plainOrder.registrationNumber,
    birds: plainOrder.birds,
    totalWeight: plainOrder.totalWeight,
    deliveredWeight: plainOrder.deliveredWeight,
    averageBirdWeight: plainOrder.averageBirdWeight,
    tentativePrice: plainOrder.tentativePrice,
    tentativeAmount: plainOrder.tentativeAmount,
    sinkagePercent: plainOrder.sinkagePercent,
    sinkageAmount: plainOrder.sinkageAmount,
    billingPrice: plainOrder.billingPrice,
    billingAmount: plainOrder.billingAmount,
    difference: plainOrder.difference,
    status: plainOrder.status,
    deliveryId: plainOrder.deliveryId,
    collectionStartedAt: plainOrder.collectionStartedAt,
    collectionCompletedAt: plainOrder.collectionCompletedAt,
    deliveryStartedAt: plainOrder.deliveryStartedAt,
    deliveryCompletedAt: plainOrder.deliveryCompletedAt,
    createdAt: plainOrder.createdAt,
    updatedAt: plainOrder.updatedAt,
  };
};

/**
 * Generate poultryOrderCode: {poultryCode}-{DDMMYY}-{orderCount}
 */
const generatePoultryOrderCode = async (poultryFarm, date) => {
  const orderDate = new Date(date);
  const day = String(orderDate.getDate()).padStart(2, '0');
  const month = String(orderDate.getMonth() + 1).padStart(2, '0');
  const year = String(orderDate.getFullYear()).slice(-2);
  const dateStr = `${day}${month}${year}`;

  // Get count of orders for this farm on this date
  const startOfDay = new Date(orderDate);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(orderDate);
  endOfDay.setHours(23, 59, 59, 999);

  const orderCount = await PoultryOrder.count({
    where: {
      poultryFarmId: poultryFarm.id,
      date: {
        [sequelize.Sequelize.Op.between]: [startOfDay, endOfDay],
      },
    },
  });

  return `${poultryFarm.code}-${dateStr}-${orderCount + 1}`;
};

/**
 * Create a new poultry order
 */
const createPoultryOrder = catchAsync(async (req, res) => {
  const { poultryFarmId, vehicleId, date, ...orderBody } = req.body;

  // Validate required fields
  if (!poultryFarmId) {
    throw new ApiError(400, 'poultryFarmId is required');
  }

  const t = await sequelize.transaction();

  try {
    // Fetch the poultry farm
    const poultryFarm = await PoultryFarm.findByPk(poultryFarmId);
    if (!poultryFarm) {
      throw new ApiError(404, 'Poultry farm not found');
    }

    // Fetch the vehicle if vehicleId is provided
    let vehicle = null;
    if (vehicleId) {
      vehicle = await Vehicle.findByPk(vehicleId);
      if (!vehicle) {
        throw new ApiError(404, 'Vehicle not found');
      }
    }

    // Generate poultryOrderCode
    const orderDate = date || new Date();
    const poultryOrderCode = await generatePoultryOrderCode(
      poultryFarm,
      orderDate
    );

    // Create the poultry order
    const order = await PoultryOrder.create(
      {
        ...orderBody,
        poultryFarmId,
        poultryFarmName: poultryFarm.name,
        vehicleId: vehicleId || null,
        registrationNumber: vehicle ? vehicle.registrationNumber : null,
        date: orderDate,
        poultryOrderCode,
      },
      { transaction: t }
    );

    await t.commit();

    const completeOrder = await PoultryOrder.findByPk(order.id);

    res.status(201).json({
      success: true,
      data: transformPoultryOrderResponse(completeOrder),
    });
  } catch (error) {
    await t.rollback();
    throw error;
  }
});

/**
 * Get all poultry orders with eager loading
 */
const getAllPoultryOrders = catchAsync(async (req, res) => {
  const orders = await PoultryOrder.findAll({
    order: [['date', 'DESC']],
  });

  const transformedOrders = orders.map((order) =>
    transformPoultryOrderResponse(order)
  );

  res.status(200).json({
    success: true,
    count: transformedOrders.length,
    data: transformedOrders,
  });
});

/**
 * Get poultry order by ID with related data
 */
const getPoultryOrderById = catchAsync(async (req, res) => {
  const order = await PoultryOrder.findByPk(req.params.id);

  if (!order) {
    throw new ApiError(404, 'Poultry order not found');
  }

  res.status(200).json({
    success: true,
    data: transformPoultryOrderResponse(order),
  });
});

/**
 * Update poultry order
 */
const updatePoultryOrder = catchAsync(async (req, res) => {
  const t = await sequelize.transaction();

  try {
    const order = await PoultryOrder.findByPk(req.params.id);

    if (!order) {
      throw new ApiError(404, 'Poultry order not found');
    }

    // If poultryFarmId is being updated, fetch the new farm name
    if (
      req.body.poultryFarmId &&
      req.body.poultryFarmId !== order.poultryFarmId
    ) {
      const newPoultryFarm = await PoultryFarm.findByPk(req.body.poultryFarmId);
      if (!newPoultryFarm) {
        throw new ApiError(404, 'New poultry farm not found');
      }
      req.body.poultryFarmName = newPoultryFarm.name;
    }

    // If vehicleId is being updated, fetch the new vehicle registration number
    if (req.body.vehicleId && req.body.vehicleId !== order.vehicleId) {
      const newVehicle = await Vehicle.findByPk(req.body.vehicleId);
      if (!newVehicle) {
        throw new ApiError(404, 'New vehicle not found');
      }
      req.body.registrationNumber = newVehicle.registrationNumber;
    }

    await order.update(req.body, { transaction: t });

    await t.commit();

    const updatedOrder = await PoultryOrder.findByPk(req.params.id);

    res.status(200).json({
      success: true,
      data: transformPoultryOrderResponse(updatedOrder),
    });
  } catch (error) {
    await t.rollback();
    throw error;
  }
});

/**
 * Delete poultry order
 */
const deletePoultryOrder = catchAsync(async (req, res) => {
  const order = await PoultryOrder.findByPk(req.params.id);

  if (!order) {
    throw new ApiError(404, 'Poultry order not found');
  }

  await order.destroy();

  res.status(200).json({
    success: true,
    message: 'Poultry order deleted successfully',
  });
});

/**
 * Schedule poultry order for pickup (status: Created → Scheduled)
 */
const schedulePickup = catchAsync(async (req, res) => {
  const { vehicleId } = req.body;
  const statusTransition = require('../utils/statusTransition');

  const order = await PoultryOrder.findByPk(req.params.id);
  if (!order) {
    throw new ApiError(404, 'Poultry order not found');
  }

  // Validate status transition
  statusTransition.validatePoultryOrderTransition(order.status, 'Scheduled');

  // Get vehicle and update registration
  let vehicle = null;
  if (vehicleId) {
    vehicle = await Vehicle.findByPk(vehicleId);
    if (!vehicle) {
      throw new ApiError(404, 'Vehicle not found');
    }
  }

  await order.update({
    vehicleId: vehicleId || null,
    registrationNumber: vehicle ? vehicle.registrationNumber : null,
    status: 'Scheduled',
  });

  const updatedOrder = await PoultryOrder.findByPk(req.params.id);

  res.status(200).json({
    success: true,
    message: 'Pickup scheduled successfully',
    data: transformPoultryOrderResponse(updatedOrder),
  });
});

/**
 * Start collection from farm (status: Scheduled → In Transit)
 */
const startCollection = catchAsync(async (req, res) => {
  const statusTransition = require('../utils/statusTransition');

  const order = await PoultryOrder.findByPk(req.params.id);
  if (!order) {
    throw new ApiError(404, 'Poultry order not found');
  }

  // Validate status transition
  statusTransition.validatePoultryOrderTransition(order.status, 'In Transit');

  await order.update({
    status: 'In Transit',
    collectionStartedAt: new Date(),
  });

  const updatedOrder = await PoultryOrder.findByPk(req.params.id);

  res.status(200).json({
    success: true,
    message: 'Collection started',
    data: transformPoultryOrderResponse(updatedOrder),
  });
});

/**
 * Complete collection from farm
 */
const completeCollection = catchAsync(async (req, res) => {
  const { actualWeight } = req.body;

  const order = await PoultryOrder.findByPk(req.params.id);
  if (!order) {
    throw new ApiError(404, 'Poultry order not found');
  }

  if (order.status !== 'In Transit') {
    throw new ApiError(
      400,
      'Collection can only be completed for In Transit orders'
    );
  }

  // Validate actual weight
  const weightValidator = require('../utils/weightValidator');
  const validation = weightValidator.validateDeliveredWeight(
    actualWeight,
    order.totalWeight
  );
  if (!validation.valid) {
    throw new ApiError(400, validation.error);
  }

  await order.update({
    collectionCompletedAt: new Date(),
  });

  const updatedOrder = await PoultryOrder.findByPk(req.params.id);

  res.status(200).json({
    success: true,
    message: 'Collection completed',
    data: transformPoultryOrderResponse(updatedOrder),
  });
});

/**
 * Get distribution summary (auto-aggregated from shop deliveries)
 */
const getDistributionSummary = catchAsync(async (req, res) => {
  const { ShopOrder } = require('../models');

  const order = await PoultryOrder.findByPk(req.params.id);
  if (!order) {
    throw new ApiError(404, 'Poultry order not found');
  }

  // Get all shop orders that received from this poultry order
  const shopOrders = await ShopOrder.findAll({
    where: sequelize.where(
      sequelize.cast(sequelize.col('poultryOrderIds'), 'varchar'),
      sequelize.Op.contains,
      order.id.toString()
    ),
  });

  const totalDelivered = shopOrders.reduce((sum, so) => {
    return sum + (parseFloat(so.deliveredWeight) || 0);
  }, 0);

  const sinkage = order.totalWeight - totalDelivered;
  const sinkagePercent =
    order.totalWeight > 0 ? (sinkage / order.totalWeight) * 100 : 0;

  res.status(200).json({
    success: true,
    data: {
      poultryOrderCode: order.poultryOrderCode,
      farmName: order.poultryFarmName,
      totalCollected: order.totalWeight,
      shopDeliveries: shopOrders.map((so) => ({
        shopOrderId: so.orderId,
        shopName: so.shopName,
        deliveredWeight: so.deliveredWeight,
        deliveredQuantity: so.deliveredQuantity,
        status: so.status,
      })),
      totalDelivered,
      sinkageWeight: sinkage.toFixed(2),
      sinkagePercent: sinkagePercent.toFixed(2),
    },
  });
});

module.exports = {
  createPoultryOrder,
  getAllPoultryOrders,
  getPoultryOrderById,
  updatePoultryOrder,
  deletePoultryOrder,
  schedulePickup,
  startCollection,
  completeCollection,
  getDistributionSummary,
};
