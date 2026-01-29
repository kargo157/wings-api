const express = require('express');
const {
  getAllDeliveries,
  getDeliveryById,
  createDeliveryRoute,
  startDelivery,
  completeDeliveryStop,
  completeDelivery,
  recordDeliveryPayment,
  getDeliverySummary,
  updateDelivery,
  deleteDelivery,
} = require('../controllers/deliveryController');

const router = express.Router();

router.post('/', createDeliveryRoute);
router.get('/', getAllDeliveries);
router.get('/report/summary', getDeliverySummary);
router.get('/:id', getDeliveryById);
router.get('/:id/summary', getDeliverySummary);
router.put('/:id', updateDelivery);
router.delete('/:id', deleteDelivery);

// Route lifecycle endpoints
router.put('/:id/start', startDelivery);
router.put('/:id/complete-stop/:shopOrderId', completeDeliveryStop);
router.put('/:id/complete', completeDelivery);
router.put('/:id/record-payment', recordDeliveryPayment);

module.exports = router;
