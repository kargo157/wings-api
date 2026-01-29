const {
  Delivery,
  ShopOrder,
  PoultryOrder,
  Vehicle,
  User,
  sequelize,
} = require('../models');
const catchAsync = require('../utils/catchAsync');
const ApiError = require('../utils/ApiError');
const {
  validateRoute,
  updateRouteTotals,
  getRouteSummary,
} = require('../utils/routeHelper');
const {
  validateDeliveryTransition,
  getValidNextStates,
} = require('../utils/statusTransition');

/**
 * Get all deliveries
 */
const getAllDeliveries = catchAsync(async (req, res) => {
  const deliveries = await Delivery.findAll({
    include: [
      {
        model: ShopOrder,
        as: 'shopOrders',
        attributes: [
          'orderId',
          'shopCode',
          'shopName',
          'henQuantity',
          'plannedWeight',
          'deliveredQuantity',
          'deliveredWeight',
          'status',
        ],
      },
      {
        model: Vehicle,
        as: 'vehicle',
        attributes: ['id', 'registrationNumber', 'henCapacity'],
      },
      {
        model: User,
        as: 'driver',
        attributes: ['id', 'fullName', 'phone'],
      },
    ],
    order: [['createdAt', 'DESC']],
  });

  res.status(200).json({
    success: true,
    count: deliveries.length,
    data: deliveries,
  });
});

/**
 * Get delivery by ID with full details
 */
const getDeliveryById = catchAsync(async (req, res) => {
  const delivery = await Delivery.findByPk(req.params.id, {
    include: [
      {
        model: ShopOrder,
        as: 'shopOrders',
        attributes: [
          'orderId',
          'shopCode',
          'shopName',
          'henQuantity',
          'plannedWeight',
          'deliveredQuantity',
          'deliveredWeight',
          'status',
        ],
      },
      {
        model: Vehicle,
        as: 'vehicle',
        attributes: ['id', 'registrationNumber', 'henCapacity'],
      },
      {
        model: User,
        as: 'driver',
        attributes: ['id', 'fullName', 'phone', 'email'],
      },
    ],
  });

  if (!delivery) {
    throw new ApiError(404, 'Delivery not found');
  }

  const summary = await getRouteSummary(delivery);

  res.status(200).json({
    success: true,
    data: delivery,
    summary,
  });
});

/**
 * Create a new delivery route
 */
const createDeliveryRoute = catchAsync(async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { vehicleId, driverId, shopOrderIds } = req.body;

    // Validate required fields
    if (!vehicleId || !driverId || !shopOrderIds || shopOrderIds.length === 0) {
      throw new ApiError(
        400,
        'vehicleId, driverId, and shopOrderIds are required'
      );
    }

    // Verify vehicle exists and get capacity
    const vehicle = await Vehicle.findByPk(vehicleId);
    if (!vehicle) {
      throw new ApiError(404, 'Vehicle not found');
    }

    // Verify driver exists and is a valid user
    const driver = await User.findByPk(driverId);
    if (!driver) {
      throw new ApiError(404, 'Driver not found');
    }

    // Verify all shop orders exist
    const shopOrders = await ShopOrder.findAll({
      where: { orderId: shopOrderIds },
    });
    if (shopOrders.length !== shopOrderIds.length) {
      throw new ApiError(400, 'One or more shop orders not found');
    }

    // Prepare order inputs with correct weight calculation
    const orderInputs = shopOrders.map((so) => {
      const plannedWeightRaw = parseFloat(so.plannedWeight);
      const plannedWeight =
        plannedWeightRaw > 0 ? plannedWeightRaw : so.henQuantity * 1.5;
      return {
        shopOrder: so,
        shopOrderId: so.orderId,
        plannedHenCount: so.henQuantity,
        plannedWeight: parseFloat(plannedWeight.toFixed(2)),
      };
    });

    // Validate route (no duplicates, capacity check)
    const validation = await validateRoute(vehicleId, orderInputs);
    if (!validation.valid) {
      throw new ApiError(400, `Route validation failed: ${validation.error}`);
    }

    // Create delivery with status Planned
    const delivery = await Delivery.create(
      {
        status: 'Planned',
        vehicleId,
        driverId,
        totalShopOrderIds: shopOrderIds,
        totalPlannedHens: orderInputs.reduce(
          (sum, item) => sum + item.plannedHenCount,
          0
        ),
        totalPlannedWeight: orderInputs.reduce(
          (sum, item) => sum + item.plannedWeight,
          0
        ),
      },
      { transaction: t }
    );

    // Update shop orders with delivery reference and status
    for (const item of orderInputs) {
      await item.shopOrder.update(
        {
          status: 'Out For Delivery',
          deliveryId: delivery.id
        },
        { transaction: t }
      );
    }

    await t.commit();

    const completeDelivery = await Delivery.findByPk(delivery.id, {
      include: [
        {
          model: ShopOrder,
          as: 'shopOrders',
        },
        {
          model: Vehicle,
          as: 'vehicle',
        },
        {
          model: User,
          as: 'driver',
        },
      ],
    });

    res.status(201).json({
      success: true,
      message: 'Delivery route created successfully',
      data: completeDelivery,
    });
  } catch (error) {
    await t.rollback();
    throw error;
  }
});

/**
 * Start delivery route
 */
const startDelivery = catchAsync(async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const delivery = await Delivery.findByPk(req.params.id, { transaction: t });

    if (!delivery) {
      throw new ApiError(404, 'Delivery not found');
    }

    // Validate transition
    const isValid = validateDeliveryTransition(
      delivery.status,
      'Out For Delivery'
    );
    if (!isValid) {
      const validNext = getValidNextStates('Delivery', delivery.status);
      throw new ApiError(
        400,
        `Cannot transition from ${delivery.status} to OutForDelivery. Valid transitions: ${validNext.join(', ')}`
      );
    }

    // Update delivery status and start timestamp
    await delivery.update(
      {
        status: 'Out For Delivery',
        startedAt: new Date(),
      },
      { transaction: t }
    );

    // Note: ShopOrders are already 'Out For Delivery' from creation.
    // If we wanted to be strict, we could enforce it here again, 
    // but the status 'Out For Delivery' covers both Planned and In Transit phases for the order itself.

    // Update related poultry orders to In Transit
    if (
      delivery.totalPoultryOrderIds &&
      delivery.totalPoultryOrderIds.length > 0
    ) {
      await PoultryOrder.update(
        { status: 'In Transit', deliveryStartedAt: new Date() },
        {
          where: { id: delivery.totalPoultryOrderIds },
          transaction: t,
        }
      );
    }

    await t.commit();

    const updatedDelivery = await Delivery.findByPk(req.params.id, {
      include: [
        { model: ShopOrder, as: 'shopOrders' },
        { model: Vehicle, as: 'vehicle' },
        { model: User, as: 'driver' },
      ],
    });

    res.status(200).json({
      success: true,
      message: 'Delivery started',
      data: updatedDelivery,
    });
  } catch (error) {
    await t.rollback();
    throw error;
  }
});

/**
 * Complete a single delivery stop (Shop Order)
 */
const completeDeliveryStop = catchAsync(async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { id: deliveryId, shopOrderId } = req.params;
    const { actualHenCount, actualWeight } = req.body;

    // Verify delivery exists
    const delivery = await Delivery.findByPk(deliveryId, { transaction: t });
    if (!delivery) {
      throw new ApiError(404, 'Delivery not found');
    }

    // Verify shop order exists and belongs to delivery
    const shopOrder = await ShopOrder.findByPk(shopOrderId, {
      transaction: t,
    });

    if (!shopOrder) {
      throw new ApiError(404, 'Shop order not found');
    }

    if (shopOrder.deliveryId !== deliveryId) {
      throw new ApiError(400, 'Shop order does not belong to this delivery');
    }

    // Validate quantities don't exceed planned
    if (actualHenCount > shopOrder.henQuantity) {
      throw new ApiError(
        400,
        `Delivered hens (${actualHenCount}) cannot exceed planned (${shopOrder.henQuantity})`
      );
    }

    if (actualWeight > shopOrder.plannedWeight) {
      throw new ApiError(
        400,
        `Delivered weight (${actualWeight}) cannot exceed planned (${shopOrder.plannedWeight})`
      );
    }

    // Update ShopOrder
    await shopOrder.update(
      {
        deliveredQuantity: actualHenCount,
        deliveredWeight: actualWeight,
        deliveredAt: new Date(),
        status: 'Delivered',
      },
      { transaction: t }
    );

    await t.commit();

    // Fetch updated shop order to return
    const updatedShopOrder = await ShopOrder.findByPk(shopOrderId);

    res.status(200).json({
      success: true,
      message: 'Delivery stop (Shop Order) completed',
      data: updatedShopOrder,
    });
  } catch (error) {
    await t.rollback();
    throw error;
  }
});

/**
 * Complete entire delivery route
 */
const completeDelivery = catchAsync(async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const delivery = await Delivery.findByPk(req.params.id, {
      include: [{ model: ShopOrder, as: 'shopOrders' }],
      transaction: t,
    });

    if (!delivery) {
      throw new ApiError(404, 'Delivery not found');
    }

    // Validate all shop orders are delivered
    const undeliveredOrders = delivery.shopOrders.filter(
      (order) => order.status !== 'Delivered'
    );
    if (undeliveredOrders.length > 0) {
      throw new ApiError(
        400,
        `Cannot complete delivery: ${undeliveredOrders.length} orders not yet delivered`
      );
    }

    // Update delivery status
    await delivery.update(
      {
        status: 'Completed',
        completedAt: new Date(),
      },
      { transaction: t }
    );

    // Update related poultry orders to Delivered
    if (
      delivery.totalPoultryOrderIds &&
      delivery.totalPoultryOrderIds.length > 0
    ) {
      await PoultryOrder.update(
        { status: 'Delivered', deliveryCompletedAt: new Date() },
        {
          where: { id: delivery.totalPoultryOrderIds },
          transaction: t,
        }
      );
    }

    // Recalculate delivery totals
    const updatedTotals = await updateRouteTotals(delivery.id, t);

    await t.commit();

    const completedDelivery = await Delivery.findByPk(req.params.id, {
      include: [
        { model: ShopOrder, as: 'shopOrders' },
        { model: Vehicle, as: 'vehicle' },
        { model: User, as: 'driver' },
      ],
    });

    res.status(200).json({
      success: true,
      message: 'Delivery completed',
      data: completedDelivery,
    });
  } catch (error) {
    await t.rollback();
    throw error;
  }
});

/**
 * Record delivery payment
 */
const recordDeliveryPayment = catchAsync(async (req, res) => {
  const { amountReceived, paymentMethod } = req.body;

  if (!amountReceived || !paymentMethod) {
    throw new ApiError(400, 'amountReceived and paymentMethod are required');
  }

  const delivery = await Delivery.findByPk(req.params.id);

  if (!delivery) {
    throw new ApiError(404, 'Delivery not found');
  }

  if (delivery.status !== 'Completed') {
    throw new ApiError(400, 'Can only record payment for completed deliveries');
  }

  await delivery.update({
    amountReceived,
    paymentMethod,
    paymentDate: new Date(),
  });

  const updatedDelivery = await Delivery.findByPk(req.params.id, {
    include: [
      { model: ShopOrder, as: 'shopOrders' },
      { model: Vehicle, as: 'vehicle' },
      { model: User, as: 'driver' },
    ],
  });

  res.status(200).json({
    success: true,
    message: 'Payment recorded successfully',
    data: updatedDelivery,
  });
});

/**
 * Get delivery performance summary
 */
const getDeliverySummary = catchAsync(async (req, res) => {
  const delivery = await Delivery.findByPk(req.params.id, {
    include: [
      {
        model: ShopOrder,
        as: 'shopOrders',
      },
      {
        model: Vehicle,
        as: 'vehicle',
      },
      {
        model: User,
        as: 'driver',
      },
    ],
  });

  if (!delivery) {
    throw new ApiError(404, 'Delivery not found');
  }

  const summary = await getRouteSummary(delivery);

  res.status(200).json({
    success: true,
    data: {
      delivery,
      summary,
    },
  });
});


/**
 * Update delivery route (only if status is Planned)
 */
const updateDelivery = catchAsync(async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { id } = req.params;
    const { vehicleId, driverId, shopOrderIds, status, amountReceived, paymentMethod } = req.body;

    const delivery = await Delivery.findByPk(id, {
      include: [{ model: ShopOrder, as: 'shopOrders' }],
      transaction: t,
    });

    if (!delivery) {
      throw new ApiError(404, 'Delivery not found');
    }

    // Allow status update even if not Planned (e.g. to Cancelled)
    // But route updates (vehicle/driver/orders) should only be for Planned
    if (delivery.status !== 'Planned' && (vehicleId || driverId || shopOrderIds)) {
      throw new ApiError(400, 'Route details can only be updated for planned deliveries');
    }

    if (status) delivery.status = status;
    if (amountReceived !== undefined) delivery.amountReceived = amountReceived;
    if (paymentMethod) delivery.paymentMethod = paymentMethod;

    // Update vehicle and driver if provided
    if (vehicleId) {
      const vehicle = await Vehicle.findByPk(vehicleId);
      if (!vehicle) {
        throw new ApiError(404, 'Vehicle not found');
      }
      delivery.vehicleId = vehicleId;
    }

    if (driverId) {
      const driver = await User.findByPk(driverId);
      if (!driver) {
        throw new ApiError(404, 'Driver not found');
      }
      delivery.driverId = driverId;
    }

    // Update shop orders if provided
    if (shopOrderIds) {
      // 1. Revert old shop orders status to Ordered and clear deliveryId
      const oldShopOrders = delivery.shopOrders;
      if (oldShopOrders.length > 0) {
        const oldIds = oldShopOrders.map(so => so.orderId);
        await ShopOrder.update(
          { status: 'Ordered', deliveryId: null },
          { where: { orderId: oldIds }, transaction: t }
        );
      }

      // 2. Verify new shop orders exist
      const newShopOrders = await ShopOrder.findAll({
        where: { orderId: shopOrderIds },
      });
      if (newShopOrders.length !== shopOrderIds.length) {
        throw new ApiError(400, 'One or more new shop orders not found');
      }

      // Prepare new order inputs with correct weight calculation
      const orderInputs = newShopOrders.map((so) => {
        const plannedWeightRaw = parseFloat(so.plannedWeight);
        const plannedWeight =
          plannedWeightRaw > 0 ? plannedWeightRaw : so.henQuantity * 1.5;
        return {
          shopOrder: so,
          shopOrderId: so.orderId,
          plannedHenCount: so.henQuantity,
          plannedWeight: parseFloat(plannedWeight.toFixed(2)),
        };
      });

      // Validate new route
      const validation = await validateRoute(
        vehicleId || delivery.vehicleId,
        orderInputs
      );
      if (!validation.valid) {
        throw new ApiError(400, `Route validation failed: ${validation.error}`);
      }

      // 3. Update new shop orders with delivery reference and status
      for (const item of orderInputs) {
        await item.shopOrder.update(
          {
            status: 'Out For Delivery',
            deliveryId: delivery.id
          },
          { transaction: t }
        );
      }

      delivery.totalShopOrderIds = shopOrderIds;
      delivery.totalPlannedHens = orderInputs.reduce(
        (sum, item) => sum + item.plannedHenCount,
        0
      );
      delivery.totalPlannedWeight = orderInputs.reduce(
        (sum, item) => sum + item.plannedWeight,
        0
      );
    }

    await delivery.save({ transaction: t });
    await t.commit();

    const updatedDelivery = await Delivery.findByPk(id, {
      include: [
        { model: ShopOrder, as: 'shopOrders' },
        { model: Vehicle, as: 'vehicle' },
        { model: User, as: 'driver' },
      ],
    });

    res.status(200).json({
      success: true,
      message: 'Delivery updated successfully',
      data: updatedDelivery,
    });
  } catch (error) {
    await t.rollback();
    throw error;
  }
});

/**
 * Delete delivery route and revert associated orders
 */
const deleteDelivery = catchAsync(async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { id } = req.params;
    const delivery = await Delivery.findByPk(id, {
      include: [{ model: ShopOrder, as: 'shopOrders' }],
      transaction: t,
    });

    if (!delivery) {
      throw new ApiError(404, 'Delivery not found');
    }

    // Revert associated shop orders to Ordered and clear deliveryId
    const shopOrderIds = delivery.shopOrders.map((so) => so.orderId);
    if (shopOrderIds.length > 0) {
      await ShopOrder.update(
        { status: 'Ordered', deliveryId: null },
        { where: { orderId: shopOrderIds }, transaction: t }
      );
    }

    // Revert associated poultry orders if any
    if (
      delivery.totalPoultryOrderIds &&
      delivery.totalPoultryOrderIds.length > 0
    ) {
      await PoultryOrder.update(
        { status: 'Scheduled', deliveryId: null },
        {
          where: { id: delivery.totalPoultryOrderIds },
          transaction: t,
        }
      );
    }

    await delivery.destroy({ transaction: t });

    await t.commit();

    res.status(200).json({
      success: true,
      message: 'Delivery deleted successfully',
    });
  } catch (error) {
    await t.rollback();
    throw error;
  }
});

module.exports = {
  getAllDeliveries,
  getDeliveryById,
  createDeliveryRoute,
  startDelivery,
  completeDeliveryStop,
  completeDelivery,
  recordDeliveryPayment,
  getDeliverySummary,
  updateDelivery,
  deleteDelivery,
};
