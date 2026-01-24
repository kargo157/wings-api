/**
 * Demand Aggregation Helper
 * Aggregates demand from shop orders and calculates total requirements
 */

const { ShopOrder, PoultryOrder, sequelize } = require('../models');
const ApiError = require('./ApiError');

/**
 * Get total demand aggregation across all shops
 */
const getTotalDemandAggregation = async () => {
  const shopOrders = await ShopOrder.findAll({
    where: { status: 'Ordered' },
    attributes: ['henQuantity', 'orderDetails'],
  });

  const totalHens = shopOrders.reduce((sum, order) => {
    return sum + (order.henQuantity || 0);
  }, 0);

  return {
    totalOrders: shopOrders.length,
    totalHensOrdered: totalHens,
    orders: shopOrders,
  };
};

/**
 * Get demand aggregation by shop
 */
const getDemandByShop = async (shopId) => {
  const shopOrders = await ShopOrder.findAll({
    where: { shopId, status: 'Ordered' },
  });

  const totalHens = shopOrders.reduce((sum, order) => {
    return sum + (order.henQuantity || 0);
  }, 0);

  return {
    shopId,
    totalOrders: shopOrders.length,
    totalHensOrdered: totalHens,
    orders: shopOrders,
  };
};

/**
 * Compare demand vs supply
 */
const compareSupplyDemand = async () => {
  // Get all pending shop orders
  const demand = await ShopOrder.findAll({
    where: { status: ['Ordered', 'Out For Delivery'] },
    attributes: [sequelize.fn('SUM', sequelize.col('henQuantity')), 'id'],
    raw: true,
  });

  // Get all available supply
  const supply = await PoultryOrder.findAll({
    where: { status: ['Created', 'Scheduled', 'In Transit'] },
    attributes: ['birds', 'totalWeight'],
    raw: true,
  });

  const totalDemand = demand[0]?.['SUM(`henQuantity`)'] || 0;
  const totalSupply = supply.reduce((sum, po) => sum + po.birds, 0);
  const supplyWeight = supply.reduce(
    (sum, po) => sum + parseFloat(po.totalWeight),
    0
  );

  return {
    totalDemandHens: totalDemand,
    totalSupplyHens: totalSupply,
    supplyWeight,
    balanced: totalDemand === totalSupply,
    surplus: totalSupply - totalDemand,
    shortage: totalDemand - totalSupply,
  };
};

/**
 * Suggest supply requirement based on demand
 */
const suggestSupplyRequirement = async () => {
  const aggr = await getTotalDemandAggregation();
  return {
    requiredHens: aggr.totalHensOrdered,
    estimatedWeight: aggr.totalHensOrdered * 7.5, // Avg weight ~7.5kg per hen
    shops: aggr.totalOrders,
  };
};

module.exports = {
  getTotalDemandAggregation,
  getDemandByShop,
  compareSupplyDemand,
  suggestSupplyRequirement,
};
