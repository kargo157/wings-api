const logger = require('./logger');

/**
 * Safely execute a background task with improved error handling
 * @param {Promise} task - The task promise to execute
 * @param {Object} context - Context information for logging { operation, entityId, orderId, etc. }
 * @param {boolean} critical - Whether task failure should be tracked (default: false)
 */
const executeBackgroundTask = (task, context = {}, critical = false) => {
  const { operation = 'Unknown', entityId = '', orderId = '' } = context;
  const contextStr = `[${operation}] ${entityId ? `ID: ${entityId}` : ''} ${orderId ? `Order: ${orderId}` : ''}`.trim();

  task
    .then(() => {
      logger.info(`✓ Background task succeeded: ${contextStr}`);
    })
    .catch(err => {
      const errorMsg = `Background task failed: ${contextStr} - ${err.message}`;
      if (critical) {
        logger.error(errorMsg, { stack: err.stack });
      } else {
        logger.warn(errorMsg);
      }
    });
};

module.exports = {
  executeBackgroundTask,
};
