const express = require('express');
const {
  createPoultryOrder,
  getAllPoultryOrders,
  getPoultryOrderById,
  updatePoultryOrder,
  deletePoultryOrder,
  schedulePickup,
  startCollection,
  completeCollection,
  getDistributionSummary,
} = require('../controllers/poultryOrderController');

const router = express.Router();

router.post('/', createPoultryOrder);
router.get('/', getAllPoultryOrders);
router.get('/:id', getPoultryOrderById);
router.put('/:id', updatePoultryOrder);
router.delete('/:id', deletePoultryOrder);

// Lifecycle endpoints
router.post('/:id/schedule-pickup', schedulePickup);
router.post('/:id/start-collection', startCollection);
router.post('/:id/complete-collection', completeCollection);
router.get('/:id/distribution-summary', getDistributionSummary);

module.exports = router;
