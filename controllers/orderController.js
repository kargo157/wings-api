const { ShopOrder, Shop, Vehicle, Delivery, sequelize } = require('../models');
const catchAsync = require('../utils/catchAsync');
const ApiError = require('../utils/ApiError');

/**
 * Helper to transform DB order object to the requested API response format
 */
const transformOrderResponse = (order) => {
  const plainOrder = order.get({ plain: true });

  return {
    orderID: plainOrder.orderId,
    orderCode: plainOrder.orderCode,
    shopName: plainOrder.shopName,
    shopCode: plainOrder.shopCode,
    status: plainOrder.status,
    orderDate: plainOrder.orderDate,
    scheduledDeliveryDate: plainOrder.scheduledDeliveryDate,
    assignedVehicleId: plainOrder.assignedVehicleId,
    shopId: plainOrder.shopId,
    deliveryId: plainOrder.deliveryId,
    orderDetails: plainOrder.orderDetails || [],
    henQuantity: plainOrder.henQuantity,
    plannedWeight: plainOrder.plannedWeight,
    deliveredQuantity: plainOrder.deliveredQuantity,
    deliveredWeight: plainOrder.deliveredWeight,
    poultryOrderIds: plainOrder.poultryOrderIds || [],
    handledByUserId: plainOrder.handledByUserId,
    deliveredAt: plainOrder.deliveredAt,
    deliveryData: plainOrder.delivery || null,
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

  const t = await sequelize.transaction();

  try {
    // 1. Generate orderCode (SHOPCODE-ORDERCOUNT)
    const orderCount = await ShopOrder.count({
      where: { shopCode },
      paranoid: false,
    });
    const orderCode = `${shopCode}-${orderCount + 1}`;

    // 2. Handle Delivery creation if deliveryData is provided
    let deliveryId = null;
    if (deliveryData && Object.keys(deliveryData).length > 0) {
      const delivery = await Delivery.create(deliveryData, { transaction: t });
      deliveryId = delivery.id;
    }

    // 3. Create the order (orderDetails will be part of orderBody)
    const order = await ShopOrder.create(
      {
        ...orderBody,
        shopCode,
        shopName,
        orderCode,
        deliveryId,
      },
      { transaction: t }
    );

    await t.commit();

    const completeOrder = await ShopOrder.findByPk(order.orderId, {
      include: [{ model: Delivery, as: 'delivery' }],
    });

    res.status(201).json({
      success: true,
      data: transformOrderResponse(completeOrder),
    });
  } catch (error) {
    await t.rollback();
    throw error;
  }
});

/**
 * Get all orders with eager loading
 */
const getAllOrders = catchAsync(async (req, res) => {
  const orders = await ShopOrder.findAll({
    include: [{ model: Delivery, as: 'delivery' }],
    order: [['orderDate', 'DESC']],
  });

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

    const { deliveryData, ...orderData } = req.body;

    await order.update(orderData, { transaction: t });

    if (deliveryData) {
      if (order.deliveryId) {
        const delivery = await Delivery.findByPk(order.deliveryId);
        await delivery.update(deliveryData, { transaction: t });
      } else {
        const delivery = await Delivery.create(deliveryData, {
          transaction: t,
        });
        await order.update({ deliveryId: delivery.id }, { transaction: t });
      }
    }

    await t.commit();

    const updatedOrder = await ShopOrder.findByPk(req.params.id, {
      include: [{ model: Delivery, as: 'delivery' }],
    });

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

  await order.destroy();

  res.status(200).json({
    success: true,
    message: 'Order deleted successfully',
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
 * Confirm delivery at shop (record actual weight and quantity)
 */
const confirmDelivery = catchAsync(async (req, res) => {
  const { id } = req.params;
  const { deliveredWeight, deliveredQuantity, handledByUserId } = req.body;

  const order = await ShopOrder.findByPk(id);
  if (!order) {
    throw new ApiError(404, 'Order not found');
  }

  // Validate delivery quantity doesn't exceed ordered quantity
  if (deliveredQuantity > order.henQuantity) {
    throw new ApiError(
      400,
      `Delivered quantity (${deliveredQuantity}) cannot exceed ordered quantity (${order.henQuantity})`
    );
  }

  // Update order
  await order.update({
    deliveredWeight,
    deliveredQuantity,
    deliveredAt: new Date(),
    status: 'Delivered',
    handledByUserId,
  });

  // Update related delivery line items if in a delivery
  if (order.deliveryId) {
    const { DeliveryLineItem } = require('../models');
    const lineItem = await DeliveryLineItem.findOne({
      where: { shopOrderId: id },
    });

    if (lineItem) {
      await lineItem.update({
        actualWeight: deliveredWeight,
        actualHenCount: deliveredQuantity,
        deliveredAt: new Date(),
        status: 'Delivered',
      });
    }
  }

  const updatedOrder = await ShopOrder.findByPk(id);

  res.status(200).json({
    success: true,
    message: 'Delivery confirmed successfully',
    data: transformOrderResponse(updatedOrder),
  });
});

/**
 * Get aggregation report for all shop orders
 */
const getAggregationReport = catchAsync(async (req, res) => {
  const demandHelper = require('../utils/demandHelper');

  const totalDemand = await demandHelper.getTotalDemandAggregation();
  const supplyDemandComparison = await demandHelper.compareSupplyDemand();

  res.status(200).json({
    success: true,
    data: {
      demandSummary: {
        totalOrders: totalDemand.totalOrders,
        totalHensOrdered: totalDemand.totalHensOrdered,
      },
      supplyComparison: supplyDemandComparison,
    },
  });
});

module.exports = {
  createOrder,
  getAllOrders,
  getOrderById,
  updateOrder,
  deleteOrder,
  addDeliveryData,
  getDeliveryData,
  confirmDelivery,
  getAggregationReport,
};
