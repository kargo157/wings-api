const {
  ShopOrder,
  PoultryOrder,
  Delivery,
  DeliveryLineItem,
  PoultryFarm,
  Shop,
  sequelize,
} = require('../models');
const catchAsync = require('../utils/catchAsync');
const ApiError = require('../utils/ApiError');
const {
  getTotalDemandAggregation,
  compareSupplyDemand,
} = require('../utils/demandHelper');

/**
 * Get demand vs supply report
 * Shows total hens ordered by shops vs total hens available from farms
 */
const getDemandVsSupplyReport = catchAsync(async (req, res) => {
  const { startDate, endDate } = req.query;

  // Build date filter
  const dateFilter = {};
  if (startDate)
    dateFilter.createdAt = {
      [sequelize.Sequelize.Op.gte]: new Date(startDate),
    };
  if (endDate) {
    dateFilter.createdAt = {
      ...dateFilter.createdAt,
      [sequelize.Sequelize.Op.lte]: new Date(endDate),
    };
  }

  // Get all shop orders in date range
  const shopOrders = await ShopOrder.findAll({
    where: dateFilter,
    include: [
      {
        model: Shop,
        as: 'shop',
        attributes: ['id', 'name', 'location'],
      },
    ],
  });

  // Get all poultry orders in date range
  const poultryOrders = await PoultryOrder.findAll({
    where: dateFilter,
    include: [
      {
        model: PoultryFarm,
        as: 'poultryFarm',
        attributes: ['id', 'name', 'location'],
      },
    ],
  });

  const demandAgg = getTotalDemandAggregation(shopOrders);
  const supplyAgg = getTotalDemandAggregation(poultryOrders);

  const comparison = compareSupplyDemand(demandAgg, supplyAgg);

  // Breakdown by shop
  const demandByShop = {};
  for (const order of shopOrders) {
    if (!demandByShop[order.shopId]) {
      demandByShop[order.shopId] = {
        shopId: order.shopId,
        shopName: order.shop?.name || 'Unknown',
        totalHensOrdered: 0,
        totalWeight: 0,
        orderCount: 0,
      };
    }
    demandByShop[order.shopId].totalHensOrdered += order.henQuantity || 0;
    demandByShop[order.shopId].totalWeight += order.plannedWeight || 0;
    demandByShop[order.shopId].orderCount += 1;
  }

  // Breakdown by farm
  const supplyByFarm = {};
  for (const order of poultryOrders) {
    if (!supplyByFarm[order.poultryFarmId]) {
      supplyByFarm[order.poultryFarmId] = {
        poultryFarmId: order.poultryFarmId,
        farmName: order.poultryFarm?.name || 'Unknown',
        totalHensAvailable: 0,
        totalWeight: 0,
        orderCount: 0,
      };
    }
    supplyByFarm[order.poultryFarmId].totalHensAvailable += order.totalWeight
      ? 0
      : order.henQuantity || 0;
    supplyByFarm[order.poultryFarmId].totalWeight += order.totalWeight || 0;
    supplyByFarm[order.poultryFarmId].orderCount += 1;
  }

  res.status(200).json({
    success: true,
    data: {
      summary: comparison,
      demandByShop: Object.values(demandByShop),
      supplyByFarm: Object.values(supplyByFarm),
      totalShopOrders: shopOrders.length,
      totalPoultryOrders: poultryOrders.length,
    },
  });
});

/**
 * Get delivery performance report
 * Shows completion rates, sinkage percentages, on-time delivery metrics
 */
const getDeliveryPerformanceReport = catchAsync(async (req, res) => {
  const { status, startDate, endDate } = req.query;

  // Build filters
  const dateFilter = {};
  if (startDate)
    dateFilter.createdAt = {
      [sequelize.Sequelize.Op.gte]: new Date(startDate),
    };
  if (endDate) {
    dateFilter.createdAt = {
      ...dateFilter.createdAt,
      [sequelize.Sequelize.Op.lte]: new Date(endDate),
    };
  }

  const deliveryFilter = { ...dateFilter };
  if (status) deliveryFilter.status = status;

  // Get all deliveries
  const deliveries = await Delivery.findAll({
    where: deliveryFilter,
    include: [
      {
        model: DeliveryLineItem,
        as: 'lineItems',
      },
    ],
  });

  // Calculate metrics
  let totalDeliveries = deliveries.length;
  let completedDeliveries = deliveries.filter(
    (d) => d.status === 'Completed'
  ).length;
  let cancelledDeliveries = deliveries.filter(
    (d) => d.status === 'Cancelled'
  ).length;
  let inTransitDeliveries = deliveries.filter(
    (d) => d.status === 'OutForDelivery'
  ).length;

  let totalPlannedHens = 0;
  let totalDeliveredHens = 0;
  let totalPlannedWeight = 0;
  let totalDeliveredWeight = 0;

  const deliveryDetails = [];

  for (const delivery of deliveries) {
    totalPlannedHens += delivery.totalPlannedHens || 0;
    totalDeliveredHens += delivery.totalDeliveredHens || 0;
    totalPlannedWeight += delivery.totalPlannedWeight || 0;
    totalDeliveredWeight += delivery.totalActualWeight || 0;

    const sinkageWeight =
      (delivery.totalPlannedWeight || 0) - (delivery.totalActualWeight || 0);
    const sinkagePercent =
      delivery.totalPlannedWeight > 0
        ? ((sinkageWeight / (delivery.totalPlannedWeight || 1)) * 100).toFixed(
          2
        )
        : 0;

    deliveryDetails.push({
      deliveryId: delivery.id,
      status: delivery.status,
      createdAt: delivery.createdAt,
      completedAt: delivery.completedAt,
      plannedHens: delivery.totalPlannedHens,
      deliveredHens: delivery.totalDeliveredHens,
      plannedWeight: delivery.totalPlannedWeight,
      deliveredWeight: delivery.totalActualWeight,
      sinkageWeight,
      sinkagePercent,
      lineItemCount: delivery.lineItems?.length || 0,
    });
  }

  const completionRate =
    totalDeliveries > 0
      ? ((completedDeliveries / totalDeliveries) * 100).toFixed(2)
      : 0;
  const overallSinkageWeight = totalPlannedWeight - totalDeliveredWeight;
  const overallSinkagePercent =
    totalPlannedWeight > 0
      ? ((overallSinkageWeight / totalPlannedWeight) * 100).toFixed(2)
      : 0;

  res.status(200).json({
    success: true,
    data: {
      summary: {
        totalDeliveries,
        completedDeliveries,
        inTransitDeliveries,
        cancelledDeliveries,
        completionRate: parseFloat(completionRate),
        totalPlannedHens,
        totalDeliveredHens,
        totalPlannedWeight,
        totalDeliveredWeight,
        overallSinkageWeight,
        overallSinkagePercent: parseFloat(overallSinkagePercent),
      },
      deliveryDetails: deliveryDetails.sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
      ),
    },
  });
});

/**
 * Get shop fulfillment report
 * Shows which shops received orders, fulfillment rates, total quantities delivered
 */
const getShopFulfillmentReport = catchAsync(async (req, res) => {
  const { startDate, endDate } = req.query;

  // Build date filter
  const dateFilter = {};
  if (startDate)
    dateFilter.createdAt = {
      [sequelize.Sequelize.Op.gte]: new Date(startDate),
    };
  if (endDate) {
    dateFilter.createdAt = {
      ...dateFilter.createdAt,
      [sequelize.Sequelize.Op.lte]: new Date(endDate),
    };
  }

  // Get all shop orders
  const shopOrders = await ShopOrder.findAll({
    where: dateFilter,
    include: [
      {
        model: Shop,
        as: 'shop',
        attributes: ['id', 'name', 'location', 'owner'],
      },
    ],
  });

  // Group by shop
  const shopStats = {};
  for (const order of shopOrders) {
    if (!shopStats[order.shopId]) {
      shopStats[order.shopId] = {
        shopId: order.shopId,
        shopName: order.shop?.name || 'Unknown',
        location: order.shop?.location,
        totalOrders: 0,
        deliveredOrders: 0,
        cancelledOrders: 0,
        totalHensOrdered: 0,
        totalHensDelivered: 0,
        totalWeightOrdered: 0,
        totalWeightDelivered: 0,
        orders: [],
      };
    }

    const shop = shopStats[order.shopId];
    shop.totalOrders += 1;
    shop.totalHensOrdered += order.henQuantity || 0;
    shop.totalWeightOrdered += order.plannedWeight || 0;

    if (order.status === 'Delivered') {
      shop.deliveredOrders += 1;
      shop.totalHensDelivered += order.deliveredQuantity || 0;
      shop.totalWeightDelivered += order.deliveredWeight || 0;
    } else if (order.status === 'Cancelled') {
      shop.cancelledOrders += 1;
    }

    shop.orders.push({
      orderId: order.orderId,
      status: order.status,
      henQuantity: order.henQuantity,
      deliveredQuantity: order.deliveredQuantity,
      plannedWeight: order.plannedWeight,
      deliveredWeight: order.deliveredWeight,
      deliveredAt: order.deliveredAt,
    });
  }

  // Calculate fulfillment rates
  const shopReports = Object.values(shopStats).map((shop) => ({
    ...shop,
    fulfillmentRate:
      shop.totalOrders > 0
        ? ((shop.deliveredOrders / shop.totalOrders) * 100).toFixed(2)
        : 0,
    quantityFulfillmentRate:
      shop.totalHensOrdered > 0
        ? ((shop.totalHensDelivered / shop.totalHensOrdered) * 100).toFixed(2)
        : 0,
    weightFulfillmentRate:
      shop.totalWeightOrdered > 0
        ? ((shop.totalWeightDelivered / shop.totalWeightOrdered) * 100).toFixed(
          2
        )
        : 0,
  }));

  res.status(200).json({
    success: true,
    data: {
      totalShops: shopReports.length,
      shopReports: shopReports.sort(
        (a, b) => parseFloat(b.fulfillmentRate) - parseFloat(a.fulfillmentRate)
      ),
    },
  });
});

/**
 * Get farm production report
 * Shows how much each farm supplied, collection rates, sinkage by farm
 */
const getFarmProductionReport = catchAsync(async (req, res) => {
  const { startDate, endDate } = req.query;

  // Build date filter
  const dateFilter = {};
  if (startDate)
    dateFilter.createdAt = {
      [sequelize.Sequelize.Op.gte]: new Date(startDate),
    };
  if (endDate) {
    dateFilter.createdAt = {
      ...dateFilter.createdAt,
      [sequelize.Sequelize.Op.lte]: new Date(endDate),
    };
  }

  // Get all poultry orders
  const poultryOrders = await PoultryOrder.findAll({
    where: dateFilter,
    include: [
      {
        model: PoultryFarm,
        as: 'poultryFarm',
        attributes: ['id', 'name', 'location', 'owner'],
      },
    ],
  });

  // Group by farm
  const farmStats = {};
  for (const order of poultryOrders) {
    if (!farmStats[order.poultryFarmId]) {
      farmStats[order.poultryFarmId] = {
        poultryFarmId: order.poultryFarmId,
        farmName: order.poultryFarm?.name || 'Unknown',
        location: order.poultryFarm?.location,
        totalOrders: 0,
        collectedOrders: 0,
        settledOrders: 0,
        totalBirds: 0,
        totalHensOrdered: 0,
        totalHensCollected: 0,
        totalWeightOrdered: 0,
        totalWeightCollected: 0,
        orders: [],
      };
    }

    const farm = farmStats[order.poultryFarmId];
    farm.totalOrders += 1;
    farm.totalBirds += order.birds || 0;
    farm.totalWeightOrdered += order.totalWeight || 0;

    if (order.status === 'InTransit' || order.status === 'Delivered') {
      farm.collectedOrders += 1;
      farm.totalWeightCollected += order.totalWeight || 0;
    }
    if (order.status === 'Settled') {
      farm.settledOrders += 1;
      farm.totalWeightCollected += order.totalWeight || 0;
    }

    farm.orders.push({
      poultryOrderId: order.poultryOrderId,
      status: order.status,
      henType: order.henType,
      totalWeight: order.totalWeight,
      deliveryStartedAt: order.deliveryStartedAt,
      deliveryCompletedAt: order.deliveryCompletedAt,
    });
  }

  // Calculate metrics
  const farmReports = Object.values(farmStats).map((farm) => {
    const sinkageWeight = farm.totalWeightOrdered - farm.totalWeightCollected;
    const sinkagePercent =
      farm.totalWeightOrdered > 0
        ? ((sinkageWeight / farm.totalWeightOrdered) * 100).toFixed(2)
        : 0;

    return {
      ...farm,
      collectionRate:
        farm.totalOrders > 0
          ? ((farm.collectedOrders / farm.totalOrders) * 100).toFixed(2)
          : 0,
      settlementRate:
        farm.totalOrders > 0
          ? ((farm.settledOrders / farm.totalOrders) * 100).toFixed(2)
          : 0,
      sinkageWeight,
      sinkagePercent: parseFloat(sinkagePercent),
    };
  });

  res.status(200).json({
    success: true,
    data: {
      totalFarms: farmReports.length,
      farmReports: farmReports.sort(
        (a, b) => parseFloat(b.collectionRate) - parseFloat(a.collectionRate)
      ),
    },
  });
});

module.exports = {
  getDemandVsSupplyReport,
  getDeliveryPerformanceReport,
  getShopFulfillmentReport,
  getFarmProductionReport,
};
