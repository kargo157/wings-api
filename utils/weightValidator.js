/**
 * Weight Validator Helper
 * Validates weight constraints and calculations
 */

const ApiError = require('./ApiError');

/**
 * Validate delivered weight against total weight
 */
const validateDeliveredWeight = (deliveredWeight, totalWeight) => {
  if (deliveredWeight === null || deliveredWeight === undefined) {
    return { valid: true };
  }

  const dw = parseFloat(deliveredWeight);
  const tw = parseFloat(totalWeight);

  if (isNaN(dw) || isNaN(tw)) {
    return { valid: false, error: 'Invalid weight values' };
  }

  if (dw > tw) {
    return {
      valid: false,
      error: `Delivered weight (${dw}kg) cannot exceed total weight (${tw}kg)`,
    };
  }

  if (dw < 0) {
    return {
      valid: false,
      error: 'Delivered weight cannot be negative',
    };
  }

  return { valid: true };
};

/**
 * Calculate sinkage (weight loss)
 */
const calculateSinkage = (totalWeight, deliveredWeight) => {
  const tw = parseFloat(totalWeight);
  const dw = parseFloat(deliveredWeight || 0);

  if (tw <= 0) {
    return { weight: 0, percent: 0 };
  }

  const sinkageWeight = (tw - dw).toFixed(2);
  const sinkagePercent = (((tw - dw) / tw) * 100).toFixed(2);

  return {
    weight: parseFloat(sinkageWeight),
    percent: parseFloat(sinkagePercent),
  };
};

/**
 * Validate vehicle capacity
 */
const validateVehicleCapacity = (totalWeight, henCapacity) => {
  const tw = parseFloat(totalWeight);

  if (tw > henCapacity) {
    return {
      valid: false,
      error: `Total weight (${tw}kg) exceeds vehicle capacity (${henCapacity}kg)`,
      utilization: ((tw / henCapacity) * 100).toFixed(2),
    };
  }

  return {
    valid: true,
    utilization: ((tw / henCapacity) * 100).toFixed(2),
  };
};

/**
 * Aggregate weights from line items
 */
const aggregateLineItemWeights = (lineItems) => {
  let totalPlanned = 0;
  let totalActual = 0;
  let totalHens = 0;

  lineItems.forEach((item) => {
    totalPlanned += parseFloat(item.plannedWeight || 0);
    totalActual += parseFloat(item.actualWeight || 0);
    totalHens += item.plannedHenCount || 0;
  });

  return {
    totalPlanned: parseFloat(totalPlanned.toFixed(2)),
    totalActual: parseFloat(totalActual.toFixed(2)),
    totalHens,
    sinkage: calculateSinkage(totalPlanned, totalActual),
  };
};

module.exports = {
  validateDeliveredWeight,
  calculateSinkage,
  validateVehicleCapacity,
  aggregateLineItemWeights,
};
