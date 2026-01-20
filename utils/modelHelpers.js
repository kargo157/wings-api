/**
 * Capitalizes the first letter of a string.
 * @param {string} string
 * @returns {string}
 */
const capitalizeFirstLetter = (string) => {
  if (!string || typeof string !== 'string') return string;
  const trimmed = string.trim();
  if (trimmed.length === 0) return string;
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1).toLowerCase();
};

/**
 * Normalizes enum value to match actual database values
 * @param {string} value
 * @returns {string}
 */
const normalizeEnumValue = (value) => {
  if (!value || typeof value !== 'string') return value;
  const normalized = value.trim().toLowerCase();

  // Map common variations to actual enum values
  const enumMap = {
    'out for delivery': 'Out For Delivery',
    'out for delivery': 'Out For Delivery',
    ordered: 'Ordered',
    cancelled: 'Cancelled',
    delivered: 'Delivered',
  };

  return enumMap[normalized] || capitalizeFirstLetter(value);
};

/**
 * Creates a Sequelize setter for ENUM fields to ensure proper casing.
 * @param {string} fieldName
 * @returns {Function}
 */
const setEnumCaseInsensitive = (fieldName) => {
  return function (value) {
    if (value && typeof value === 'string') {
      const transformed = normalizeEnumValue(value);
      this.setDataValue(fieldName, transformed);
    } else {
      this.setDataValue(fieldName, value);
    }
  };
};

module.exports = {
  capitalizeFirstLetter,
  setEnumCaseInsensitive,
};
