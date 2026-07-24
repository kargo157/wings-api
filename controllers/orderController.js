const { ShopOrder, Shop, Vehicle, Delivery, PoultryOrder, Rate, RateDetail, HenType, Collection, sequelize } = require('../models');
const { Op } = require('sequelize');
const catchAsync = require('../utils/catchAsync');
const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');
const { updatePoultryOrderDeliveredWeight, updatePoultryOrderStatus } = require('../utils/poultryCalculations');
const { updateOrderAmount } = require('../utils/priceCalculations');
const { buildDateRange, buildPagination } = require('../utils/queryHelpers');

/**
 * Valid status transitions — only these moves are permitted via updateOrder.
 * The Approve → Ordered transition is handled exclusively by approveOrder.
 */
const VALID_TRANSITIONS = {
  approve:          [],                              // must use /approve endpoint
  ordered:          ['out for delivery', 'cancelled'],
  'out for delivery': ['delivered', 'cancelled'],
  delivered:        [],
  cancelled:        [],
};

/**
 * Reusable include config for Rate with details when loading a ShopOrder
 */
const rateInclude = {
  model: Rate,
  as: 'rate',
  include: {
    model: RateDetail,
    as: 'rateDetails',
    include: { model: HenType, as: 'henType', attributes: ['id', 'code', 'name'] },
  },
};

/**
 * Helper to transform DB order object to the requested API response format
 */
const transformOrderResponse = (order) => {
  const plainOrder = order.get({ plain: true });

  return {
    orderID: plainOrder.orderId,
    orderCode: plainOrder.orderCode,
    poultryOrderCode: plainOrder.poultryOrderCode,
    shopName: plainOrder.shopName,
    shopCode: plainOrder.shopCode,
    orderDate: plainOrder.orderDate,
    assignedVehicleId: plainOrder.assignedVehicleId,
    assignedVehicleNo: plainOrder.vehicle ? plainOrder.vehicle.registrationNumber : null,
    driverId: plainOrder.driverId,
    status: plainOrder.status,
    deliveredAt: plainOrder.deliveredAt,
    orderDetails: plainOrder.orderDetails || [],
    delivery: plainOrder.delivery || null,
    amount: plainOrder.amount,
    rateId: plainOrder.rateId,
    rate: plainOrder.rate || null,
    henTypeId: plainOrder.henTypeId,
    henType: plainOrder.henType || null,
    birdCount: plainOrder.birdCount,
  };
};



/**
 * Create a new order with order details and delivery data
 */
const createOrder = catchAsync(async (req, res) => {
  const { shopCode, shopName, deliveryData, ...orderBody } = req.body;

  // Validate required fields
  if (!shopCode) {
    throw new ApiError(400, 'shopCode is required');
  }
  if (!shopName) {
    throw new ApiError(400, 'shopName is required');
  }

  // 0. Handle Poultry Order vehicle assignment
  if (req.body.poultryOrderCode) {
    const poultryOrder = await PoultryOrder.findOne({
      where: { poultryOrderCode: req.body.poultryOrderCode },
    });

    if (!poultryOrder) {
      throw new ApiError(400, `Poultry Order with code ${req.body.poultryOrderCode} not found`);
    }

    // Auto-assign vehicle ID from poultry order
    if (poultryOrder.vehicleId) {
      orderBody.assignedVehicleId = poultryOrder.vehicleId;
    }
    // Auto-assign driver ID from poultry order
    if (poultryOrder.driverId) {
      orderBody.driverId = poultryOrder.driverId;
    }

  }

  // Resolve Shop ID
  let shopId = req.body.shopId;
  if (!shopId && shopCode) {
    const shop = await Shop.findOne({ where: { code: shopCode } });
    if (shop) shopId = shop.id;
  }

  const t = await sequelize.transaction();

  try {
    // 1. Generate orderCode (SHOPCODE-ORDERCOUNT)
    const orderCount = await ShopOrder.count({
      where: { shopCode },
      paranoid: false,
    });
    const orderCode = `${shopCode}-${orderCount + 1}`;

    // 2. Create the order first (without delivery info yet)
    const order = await ShopOrder.create(
      {
        ...orderBody,
        shopCode,
        shopName,
        shopId,
        orderCode,
      },
      { transaction: t }
    );

    // 3. Handle Delivery creation if deliveryData is provided
    if (deliveryData && Object.keys(deliveryData).length > 0) {
      await Delivery.create(
        {
          ...deliveryData,
          orderId: order.orderId,
        },
        { transaction: t }
      );
    }

    await t.commit();

    const completeOrder = await ShopOrder.findByPk(order.orderId, {
      include: [
        { model: Delivery, as: 'delivery' },
        { model: Vehicle, as: 'vehicle' },
        { model: HenType, as: 'henType' },
        rateInclude,
      ],
    });

    // Update PoultryOrder deliveredWeight in background
    if (completeOrder.poultryOrderCode) {
      const { executeBackgroundTask } = require('../utils/backgroundTaskHelper');
      executeBackgroundTask(
        updatePoultryOrderDeliveredWeight(completeOrder.poultryOrderCode),
        { operation: 'updatePoultryWeight', entityId: completeOrder.poultryOrderCode, orderId: completeOrder.orderId }
      );
      executeBackgroundTask(
        updatePoultryOrderStatus(completeOrder.poultryOrderCode),
        { operation: 'updatePoultryStatus', entityId: completeOrder.poultryOrderCode, orderId: completeOrder.orderId }
      );
    }


    // Calculate and update amount
    // Reload to check for delivery existence if created
    if (completeOrder.delivery && completeOrder.poultryOrderCode) {
      await updateOrderAmount(completeOrder.orderId);
      // Refresh order to get the updated amount
      await completeOrder.reload();
    }

    res.status(201).json({
      success: true,
      data: transformOrderResponse(completeOrder),
    });
  } catch (error) {
    if (!t.finished) {
      await t.rollback();
    }
    throw error;
  }
});

/**
 * Get all orders with eager loading
 */
const getAllOrders = catchAsync(async (req, res) => {
  const { startDate, endDate, status, page, limit } = req.query;

  const where = {};
  const dateRange = buildDateRange(startDate, endDate);
  if (dateRange) where.orderDate = dateRange;
  if (status) where.status = status;

  const pagination = buildPagination(page, limit);

  const queryOptions = {
    where,
    include: [
      { model: Delivery, as: 'delivery' },
      { model: Vehicle, as: 'vehicle' },
      { model: HenType, as: 'henType' },
      rateInclude,
    ],
    order: [['orderDate', 'DESC']],
  };

  if (pagination) {
    const { rows, count } = await ShopOrder.findAndCountAll({
      ...queryOptions,
      limit: pagination.limit,
      offset: pagination.offset,
      distinct: true,
    });

    return res.status(200).json({
      success: true,
      count: rows.length,
      total: count,
      page: pagination.page,
      totalPages: Math.ceil(count / pagination.limit),
      data: rows.map((order) => transformOrderResponse(order)),
    });
  }

  const orders = await ShopOrder.findAll(queryOptions);

  const transformedOrders = orders.map((order) =>
    transformOrderResponse(order)
  );

  res.status(200).json({
    success: true,
    count: transformedOrders.length,
    data: transformedOrders,
  });
});

/**
 * Get order by ID with all related data
 */
const getOrderById = catchAsync(async (req, res) => {
  const order = await ShopOrder.findByPk(req.params.id, {
    include: [
      { model: Shop, as: 'shop' },
      { model: Vehicle, as: 'vehicle' },
      { model: Delivery, as: 'delivery' },
      { model: HenType, as: 'henType' },
      rateInclude,
    ],
  });

  if (!order) {
    throw new ApiError(404, 'Order not found');
  }

  res.status(200).json({
    success: true,
    data: transformOrderResponse(order),
  });
});

/**
 * Update order
 */
const updateOrder = catchAsync(async (req, res) => {
  const t = await sequelize.transaction();

  try {
    const order = await ShopOrder.findByPk(req.params.id, {
      include: [{ model: Delivery, as: 'delivery' }],
    });

    if (!order) {
      throw new ApiError(404, 'Order not found');
    }

    const oldPoultryOrderCode = order.poultryOrderCode;

    const { deliveryData, ...orderData } = req.body;

    if (orderData.shopCode) {
      const shop = await Shop.findOne({ where: { code: orderData.shopCode } });
      if (shop) orderData.shopId = shop.id;
    }

    // Handle Poultry Order vehicle/driver assignment on update
    if ('poultryOrderCode' in orderData) {
      if (orderData.poultryOrderCode) {
        // Only approved orders (status != 'Approve') can be linked to a Poultry Order
        if (order.status.toLowerCase() === 'approve') {
          throw new ApiError(
            400,
            `Cannot assign a Poultry Order to a shop order in 'Approve' status. Please approve the order first.`
          );
        }

        // Assigning a poultry order → pull vehicle + driver from it
        const poultryOrder = await PoultryOrder.findOne({
          where: { poultryOrderCode: orderData.poultryOrderCode },
        });

        if (!poultryOrder) {
          throw new ApiError(400, `Poultry Order with code ${orderData.poultryOrderCode} not found`);
        }

        if (poultryOrder.vehicleId) orderData.assignedVehicleId = poultryOrder.vehicleId;
        if (poultryOrder.driverId)  orderData.driverId          = poultryOrder.driverId;
      } else {
        // Explicitly clearing poultry order → also clear vehicle + driver
        orderData.poultryOrderCode  = null;
        orderData.assignedVehicleId = null;
        orderData.driverId          = null;
      }
    }

    // Enforce status transition rules
    if (orderData.status && orderData.status.toLowerCase() !== order.status.toLowerCase()) {
      const currentStatus = order.status.toLowerCase();
      const nextStatus = orderData.status.toLowerCase();
      const allowed = VALID_TRANSITIONS[currentStatus] ?? [];
      if (!allowed.includes(nextStatus)) {
        throw new ApiError(
          400,
          `Invalid status transition: '${order.status}' → '${orderData.status}'. ` +
          (currentStatus === 'approve'
            ? `Use PATCH /api/orders/:id/approve to approve this order.`
            : `Allowed transitions: ${allowed.length ? allowed.join(', ') : 'none'}.`)
        );
      }
    }

    await order.update(orderData, { transaction: t });

    if (deliveryData) {
      if (order.delivery) {
        await order.delivery.update(deliveryData, { transaction: t });
      } else {
        await Delivery.create(
          {
            ...deliveryData,
            orderId: order.orderId,
          },
          { transaction: t }
        );
      }
    }

    await t.commit();

    const updatedOrder = await ShopOrder.findByPk(req.params.id, {
      include: [
        { model: Delivery, as: 'delivery' },
        { model: Vehicle, as: 'vehicle' },
        { model: HenType, as: 'henType' },
        rateInclude,
      ],
    });

    // Update PoultryOrder deliveredWeight in background
    if (updatedOrder.poultryOrderCode) {
      updatePoultryOrderDeliveredWeight(updatedOrder.poultryOrderCode).catch(err =>
        logger.error('Failed to update poultry weight:', err)
      );
      updatePoultryOrderStatus(updatedOrder.poultryOrderCode).catch(err =>
        logger.error('Failed to update poultry status:', err)
      );
    }


    // Calculate and update amount
    // Refresh to check associations
    await updatedOrder.reload();
    if (updatedOrder.delivery && updatedOrder.poultryOrderCode) {
      await updateOrderAmount(updatedOrder.orderId);
      // Reload again to get the updated amount
      await updatedOrder.reload();
    }

    // If the poultry order code changed, we also need to update the old one
    if (oldPoultryOrderCode && oldPoultryOrderCode !== updatedOrder.poultryOrderCode) {
      updatePoultryOrderDeliveredWeight(oldPoultryOrderCode).catch(err =>
        logger.error('Failed to update OLD poultry weight:', err)
      );
      updatePoultryOrderStatus(oldPoultryOrderCode).catch(err =>
        logger.error('Failed to update OLD poultry status:', err)
      );
    }


    res.status(200).json({
      success: true,
      data: transformOrderResponse(updatedOrder),
    });
  } catch (error) {
    await t.rollback();
    throw error;
  }
});

/**
 * Delete order (soft delete)
 */
const deleteOrder = catchAsync(async (req, res) => {
  const order = await ShopOrder.findByPk(req.params.id);

  if (!order) {
    throw new ApiError(404, 'Order not found');
  }

  // Money already collected against this order would be orphaned
  const activeCollections = await Collection.count({
    where: { orderId: order.orderId, status: { [Op.ne]: 'Cancelled' } },
  });
  if (activeCollections > 0) {
    throw new ApiError(
      400,
      `Cannot delete: ${activeCollections} payment(s) recorded against ${order.orderCode}. Cancel them first.`
    );
  }

  // A delivered order is a financial fact; remove its delivery first
  if (order.status === 'Delivered') {
    throw new ApiError(
      400,
      `Cannot delete a delivered order. Delete its delivery record first to revert ${order.orderCode}.`
    );
  }

  const poultryOrderCode = order.poultryOrderCode;

  await order.destroy();

  if (poultryOrderCode) {
    updatePoultryOrderDeliveredWeight(poultryOrderCode).catch(err =>
      logger.error('Failed to update poultry weight:', err)
    );
    updatePoultryOrderStatus(poultryOrderCode).catch(err =>
      logger.error('Failed to update poultry status:', err)
    );
  }


  res.status(200).json({
    success: true,
    message: 'Order deleted successfully',
  });
});

/**
 * Approve a shop order — transitions status from 'Approve' to 'Ordered'
 */
const approveOrder = catchAsync(async (req, res) => {
  const order = await ShopOrder.findByPk(req.params.id);

  if (!order) {
    throw new ApiError(404, 'Order not found');
  }

  if (order.status.toLowerCase() !== 'approve') {
    throw new ApiError(400, `Order cannot be approved from status '${order.status}'`);
  }

  await order.update({ status: 'Ordered' });

  res.status(200).json({
    success: true,
    data: { orderID: order.orderId, orderCode: order.orderCode, status: order.status },
  });
});

/**
 * Add or update delivery data
 */
const addDeliveryData = catchAsync(async (req, res) => {
  req.body = { deliveryData: req.body };
  return updateOrder(req, res);
});

/**
 * Get delivery data for an order
 */
const getDeliveryData = catchAsync(async (req, res) => {
  const order = await ShopOrder.findByPk(req.params.id, {
    include: [{ model: Delivery, as: 'delivery' }],
  });

  if (!order) {
    throw new ApiError(404, 'Order not found');
  }

  res.status(200).json({
    success: true,
    data: order.delivery || null,
  });
});

/**
 * Bulk assign a poultry order code to multiple shop orders.
 * PATCH /api/orders/bulk-assign-poultry-order
 * Body: { orderIds: string[], poultryOrderCode: string | null }
 */
const bulkAssignPoultryOrder = catchAsync(async (req, res) => {
  const { orderIds, poultryOrderCode } = req.body;

  if (!orderIds || !Array.isArray(orderIds) || orderIds.length === 0) {
    throw new ApiError(400, 'orderIds must be a non-empty array');
  }

  const updateData = { poultryOrderCode: poultryOrderCode || null };

  // Eligible order IDs — when assigning, skip orders still in 'Approve' status
  let eligibleOrderIds = orderIds;
  let skippedCount = 0;

  if (poultryOrderCode) {
    // Assigning a poultry order → pull vehicle + driver from it
    const poultryOrder = await PoultryOrder.findOne({
      where: { poultryOrderCode },
    });

    if (!poultryOrder) {
      throw new ApiError(400, `Poultry Order with code ${poultryOrderCode} not found`);
    }

    if (poultryOrder.vehicleId) updateData.assignedVehicleId = poultryOrder.vehicleId;
    if (poultryOrder.driverId)  updateData.driverId          = poultryOrder.driverId;

    // Filter out 'Approve' status orders — they must be approved before linking a Poultry Order
    const approveOrders = await ShopOrder.findAll({
      where: { orderId: orderIds, status: 'Approve' },
      attributes: ['orderId'],
    });
    const approveIds = new Set(approveOrders.map(o => o.orderId));
    eligibleOrderIds = orderIds.filter(id => !approveIds.has(id));
    skippedCount = approveIds.size;
  } else {
    // Clearing poultry order → also clear vehicle + driver on all selected orders
    updateData.assignedVehicleId = null;
    updateData.driverId          = null;
  }

  let updatedCount = 0;
  if (eligibleOrderIds.length > 0) {
    [updatedCount] = await ShopOrder.update(updateData, {
      where: { orderId: eligibleOrderIds },
    });
  }

  // Background: refresh the poultry order's delivered weight + status
  if (poultryOrderCode && updatedCount > 0) {
    updatePoultryOrderDeliveredWeight(poultryOrderCode).catch(err =>
      logger.error('Failed to update poultry weight (bulk):', err)
    );
    updatePoultryOrderStatus(poultryOrderCode).catch(err =>
      logger.error('Failed to update poultry status (bulk):', err)
    );
  }

  res.status(200).json({
    success: true,
    message: skippedCount > 0
      ? `${updatedCount} order(s) updated. ${skippedCount} skipped (must be approved first).`
      : `${updatedCount} order(s) updated successfully`,
    updatedCount,
    skippedCount,
  });
});

/**
 * Get daily shop order estimation — aggregated by hen type.
 *
 * Sums bird counts across all shop orders placed today, grouped by hen type.
 * Cancelled orders are excluded (they will not be collected from farms).
 * Hen type + bird count live in the `orderDetails` JSON array
 * ([{ henType, birdCount, weightKg }]); the top-level henTypeId/birdCount
 * columns are used only as a fallback for orders without order details.
 */
const getEstimation = catchAsync(async (req, res) => {
  const today = new Date().toISOString().split('T')[0];

  const orders = await ShopOrder.findAll({
    where: {
      [Op.and]: [
        sequelize.where(
          sequelize.fn('DATE', sequelize.col('ShopOrder.orderDate')),
          '=',
          sequelize.literal(`'${today}'::date`)
        ),
        { status: { [Op.ne]: 'Cancelled' } },
      ],
    },
    include: [
      {
        model: HenType,
        as: 'henType',
        attributes: ['id', 'name'],
      },
    ],
    attributes: ['orderId', 'birdCount', 'henTypeId', 'orderDetails', 'status'],
  });

  const estimation = {
    byHenType: {},
    total: 0,
  };

  const addBirds = (henTypeName, birdCount) => {
    const count = Number(birdCount) || 0;
    if (!henTypeName || count <= 0) return;

    if (!estimation.byHenType[henTypeName]) {
      estimation.byHenType[henTypeName] = 0;
    }
    estimation.byHenType[henTypeName] += count;
    estimation.total += count;
  };

  orders.forEach((order) => {
    const details = Array.isArray(order.orderDetails) ? order.orderDetails : [];

    if (details.length > 0) {
      // Primary path: hen type + bird count come from the order line items
      details.forEach((detail) => addBirds(detail.henType, detail.birdCount));
    } else if (order.henTypeId) {
      // Fallback: use the top-level hen type + bird count columns
      const henTypeName = order.henType?.name || `Type-${order.henTypeId}`;
      addBirds(henTypeName, order.birdCount);
    }
  });

  res.status(200).json({
    success: true,
    data: estimation,
  });
});

module.exports = {
  createOrder,
  getAllOrders,
  getOrderById,
  updateOrder,
  deleteOrder,
  approveOrder,
  addDeliveryData,
  getDeliveryData,
  bulkAssignPoultryOrder,
  getEstimation,
};
