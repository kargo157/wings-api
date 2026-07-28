const { ShopOrder, Shop, Vehicle, Delivery, Rate, RateDetail, HenType, Collection, ShopOrderPoultryOrder, sequelize } = require('../models');
const { Op } = require('sequelize');
const catchAsync = require('../utils/catchAsync');
const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');
const { updatePoultryOrderDeliveredWeight, updatePoultryOrderStatus } = require('../utils/poultryCalculations');
const { updateOrderAmount } = require('../utils/priceCalculations');
const { buildDateRange, buildPagination } = require('../utils/queryHelpers');
const { resolveRequestedCodes, syncPoultryOrderLinks, codesForOrder, loadPoultryOrders } = require('../utils/poultryOrderLinks');

/**
 * Refreshes delivered weight + status for every poultry order touched by a
 * change, in the background. A shop order can draw from several poultry orders,
 * so all of them — old and new — need recalculating after a link change.
 */
const refreshPoultryOrders = (codes, context = {}) => {
    [...new Set((codes || []).filter(Boolean))].forEach((code) => {
        updatePoultryOrderDeliveredWeight(code).catch((err) =>
            logger.error(`Failed to update poultry weight for ${code}:`, err));
        updatePoultryOrderStatus(code).catch((err) =>
            logger.error(`Failed to update poultry status for ${code}:`, err));
    });
    if (context.orderId) {
        logger.debug?.(`Refreshed poultry orders for shop order ${context.orderId}`);
    }
};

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
 * Reusable include for the poultry orders supplying a shop order.
 */
const poultryLinksInclude = {
  model: ShopOrderPoultryOrder,
  as: 'poultryOrderLinks',
  required: false,
  include: [{ model: HenType, as: 'henType', attributes: ['id', 'code', 'name'] }],
};

/**
 * Helper to transform DB order object to the requested API response format
 */
const transformOrderResponse = (order) => {
  const plainOrder = order.get({ plain: true });

  const links = (plainOrder.poultryOrderLinks || [])
    .slice()
    .sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary));

  return {
    orderID: plainOrder.orderId,
    orderCode: plainOrder.orderCode,
    // Primary link — unchanged for single-poultry-order orders
    poultryOrderCode: plainOrder.poultryOrderCode,
    // Every poultry order supplying this shop order, primary first
    poultryOrderCodes: codesForOrder(plainOrder),
    poultryOrderLinks: links.map((l) => ({
      poultryOrderId: l.poultryOrderId,
      poultryOrderCode: l.poultryOrderCode,
      henTypeId: l.henTypeId,
      henTypeName: l.henType ? l.henType.name : null,
      isPrimary: l.isPrimary,
    })),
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

  // 0. Resolve the poultry orders supplying this shop order.
  //    Accepts a single poultryOrderCode or a poultryOrderCodes array — one
  //    poultry order per hen type, since a purchase carries only one type.
  const requestedCodes = resolveRequestedCodes(req.body) || [];
  delete orderBody.poultryOrderCodes;

  if (requestedCodes.length > 0) {
    const poultryOrders = await loadPoultryOrders(requestedCodes);
    const [primary] = poultryOrders;

    // The primary purchase supplies the vehicle and driver for the trip
    if (primary.vehicleId) orderBody.assignedVehicleId = primary.vehicleId;
    if (primary.driverId) orderBody.driverId = primary.driverId;
    orderBody.poultryOrderCode = primary.poultryOrderCode;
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

    // 3. Link every supplying poultry order (first one stays primary)
    if (requestedCodes.length > 0) {
      await syncPoultryOrderLinks(order.orderId, requestedCodes, { transaction: t });
    }

    // 4. Handle Delivery creation if deliveryData is provided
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
        poultryLinksInclude,
        rateInclude,
      ],
    });

    // Refresh every linked poultry order's weight + status in the background
    refreshPoultryOrders(codesForOrder(completeOrder.get({ plain: true })), {
      orderId: completeOrder.orderId,
    });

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
      poultryLinksInclude,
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
      poultryLinksInclude,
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
      include: [{ model: Delivery, as: 'delivery' }, poultryLinksInclude],
    });

    if (!order) {
      throw new ApiError(404, 'Order not found');
    }

    // Every poultry order this shop order was drawing from before the edit —
    // all of them need recalculating if the links change.
    const oldPoultryOrderCodes = codesForOrder(order.get({ plain: true }));

    const { deliveryData, ...orderData } = req.body;

    if (orderData.shopCode) {
      const shop = await Shop.findOne({ where: { code: orderData.shopCode } });
      if (shop) orderData.shopId = shop.id;
    }

    // Handle Poultry Order vehicle/driver assignment on update. Accepts a
    // single poultryOrderCode or a poultryOrderCodes array.
    const requestedCodes = resolveRequestedCodes(orderData);
    delete orderData.poultryOrderCodes;

    if (requestedCodes !== null) {
      if (requestedCodes.length > 0) {
        // Only approved orders (status != 'Approve') can be linked to a Poultry Order
        if (order.status.toLowerCase() === 'approve') {
          throw new ApiError(
            400,
            `Cannot assign a Poultry Order to a shop order in 'Approve' status. Please approve the order first.`
          );
        }

        const poultryOrders = await loadPoultryOrders(requestedCodes);
        const [primary] = poultryOrders;

        if (primary.vehicleId) orderData.assignedVehicleId = primary.vehicleId;
        if (primary.driverId)  orderData.driverId          = primary.driverId;
        orderData.poultryOrderCode = primary.poultryOrderCode;
      } else {
        // Explicitly clearing poultry orders → also clear vehicle + driver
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

    // Replace the supplying poultry orders when the request specified them
    if (requestedCodes !== null) {
      await syncPoultryOrderLinks(order.orderId, requestedCodes, { transaction: t });
    }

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
        poultryLinksInclude,
        rateInclude,
      ],
    });

    // Calculate and update amount
    // Refresh to check associations
    await updatedOrder.reload();
    if (updatedOrder.delivery && updatedOrder.poultryOrderCode) {
      await updateOrderAmount(updatedOrder.orderId);
      // Reload again to get the updated amount
      await updatedOrder.reload();
    }

    // Refresh both the newly linked poultry orders and any the order was
    // unlinked from, so weights and statuses stay correct on both sides.
    refreshPoultryOrders(
      [...codesForOrder(updatedOrder.get({ plain: true })), ...oldPoultryOrderCodes],
      { orderId: updatedOrder.orderId },
    );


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

  // Capture every supplying poultry order before the links go away
  const links = await ShopOrderPoultryOrder.findAll({
    where: { shopOrderId: order.orderId },
    attributes: ['poultryOrderCode'],
  });
  const affectedCodes = [
    ...links.map((l) => l.poultryOrderCode),
    order.poultryOrderCode,
  ];

  await ShopOrderPoultryOrder.destroy({ where: { shopOrderId: order.orderId } });
  await order.destroy();

  refreshPoultryOrders(affectedCodes, { orderId: order.orderId });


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
  const { orderIds } = req.body;

  if (!orderIds || !Array.isArray(orderIds) || orderIds.length === 0) {
    throw new ApiError(400, 'orderIds must be a non-empty array');
  }

  // Accepts a single poultryOrderCode or a poultryOrderCodes array — assigning
  // several lets one shop order draw a different hen type from each truck.
  const requestedCodes = resolveRequestedCodes(req.body) || [];

  // Poultry orders these shop orders were drawing from before the change
  const previousLinks = await ShopOrderPoultryOrder.findAll({
    where: { shopOrderId: orderIds },
    attributes: ['poultryOrderCode'],
  });
  const previousCodes = previousLinks.map((l) => l.poultryOrderCode);

  const updateData = {};

  // Eligible order IDs — when assigning, skip orders still in 'Approve' status
  let eligibleOrderIds = orderIds;
  let skippedCount = 0;

  if (requestedCodes.length > 0) {
    const poultryOrders = await loadPoultryOrders(requestedCodes);
    const [primary] = poultryOrders;

    updateData.poultryOrderCode = primary.poultryOrderCode;
    if (primary.vehicleId) updateData.assignedVehicleId = primary.vehicleId;
    if (primary.driverId)  updateData.driverId          = primary.driverId;

    // Filter out 'Approve' status orders — they must be approved before linking a Poultry Order
    const approveOrders = await ShopOrder.findAll({
      where: { orderId: orderIds, status: 'Approve' },
      attributes: ['orderId'],
    });
    const approveIds = new Set(approveOrders.map(o => o.orderId));
    eligibleOrderIds = orderIds.filter(id => !approveIds.has(id));
    skippedCount = approveIds.size;
  } else {
    // Clearing poultry orders → also clear vehicle + driver on all selected orders
    updateData.poultryOrderCode  = null;
    updateData.assignedVehicleId = null;
    updateData.driverId          = null;
  }

  let updatedCount = 0;
  if (eligibleOrderIds.length > 0) {
    const t = await sequelize.transaction();
    try {
      [updatedCount] = await ShopOrder.update(updateData, {
        where: { orderId: eligibleOrderIds },
        transaction: t,
      });

      for (const orderId of eligibleOrderIds) {
        await syncPoultryOrderLinks(orderId, requestedCodes, { transaction: t });
      }

      await t.commit();
    } catch (error) {
      await t.rollback();
      throw error;
    }
  }

  // Background: refresh weight + status on every poultry order on both sides
  if (updatedCount > 0) {
    refreshPoultryOrders([...requestedCodes, ...previousCodes]);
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
