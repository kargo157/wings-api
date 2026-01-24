/**
 * Status Transition Helper
 * Validates state transitions for orders and deliveries
 */

const ApiError = require('./ApiError');

/**
 * PoultryOrder status transitions
 */
const POULTRY_ORDER_TRANSITIONS = {
  Created: ['Scheduled', 'Cancelled'],
  Scheduled: ['In Transit', 'Cancelled'],
  'In Transit': ['Delivered', 'Cancelled'],
  Delivered: ['Settled', 'Cancelled'],
  Settled: [],
  Cancelled: [],
};

/**
 * ShopOrder status transitions
 */
const SHOP_ORDER_TRANSITIONS = {
  Ordered: ['Out For Delivery', 'Cancelled'],
  'Out For Delivery': ['Delivered', 'Cancelled'],
  Delivered: [],
  Cancelled: [],
};

/**
 * Delivery status transitions
 */
const DELIVERY_TRANSITIONS = {
  Planned: ['Out For Delivery', 'Cancelled'],
  'Out For Delivery': ['Completed', 'Cancelled'],
  Completed: [],
  Cancelled: [],
};

/**
 * Validate poultry order transition
 */
const validatePoultryOrderTransition = (currentStatus, newStatus) => {
  if (!POULTRY_ORDER_TRANSITIONS[currentStatus]) {
    throw new ApiError(400, `Unknown poultry order status: ${currentStatus}`);
  }

  if (!POULTRY_ORDER_TRANSITIONS[currentStatus].includes(newStatus)) {
    throw new ApiError(
      400,
      `Cannot transition from ${currentStatus} to ${newStatus}`
    );
  }

  return true;
};

/**
 * Validate shop order transition
 */
const validateShopOrderTransition = (currentStatus, newStatus) => {
  if (!SHOP_ORDER_TRANSITIONS[currentStatus]) {
    throw new ApiError(400, `Unknown shop order status: ${currentStatus}`);
  }

  if (!SHOP_ORDER_TRANSITIONS[currentStatus].includes(newStatus)) {
    throw new ApiError(
      400,
      `Cannot transition from ${currentStatus} to ${newStatus}`
    );
  }

  return true;
};

/**
 * Validate delivery transition
 */
const validateDeliveryTransition = (currentStatus, newStatus) => {
  if (!DELIVERY_TRANSITIONS[currentStatus]) {
    throw new ApiError(400, `Unknown delivery status: ${currentStatus}`);
  }

  if (!DELIVERY_TRANSITIONS[currentStatus].includes(newStatus)) {
    throw new ApiError(
      400,
      `Cannot transition from ${currentStatus} to ${newStatus}`
    );
  }

  return true;
};

/**
 * Get valid next states for a given status
 */
const getValidNextStates = (type, currentStatus) => {
  const transitions = {
    poultry_order: POULTRY_ORDER_TRANSITIONS,
    shop_order: SHOP_ORDER_TRANSITIONS,
    delivery: DELIVERY_TRANSITIONS,
  };

  const map = transitions[type];
  if (!map || !map[currentStatus]) {
    return [];
  }

  return map[currentStatus];
};

module.exports = {
  POULTRY_ORDER_TRANSITIONS,
  SHOP_ORDER_TRANSITIONS,
  DELIVERY_TRANSITIONS,
  validatePoultryOrderTransition,
  validateShopOrderTransition,
  validateDeliveryTransition,
  getValidNextStates,
};
