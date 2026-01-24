const express = require('express');
const {
  createOrder,
  getAllOrders,
  getOrderById,
  updateOrder,
  deleteOrder,
  addDeliveryData,
  getDeliveryData,
  confirmDelivery,
  getAggregationReport,
} = require('../controllers/orderController');

const router = express.Router();

router.post('/', createOrder);
router.get('/', getAllOrders);
router.get('/report/aggregation', getAggregationReport);
router.get('/:id', getOrderById);
router.put('/:id', updateOrder);
router.delete('/:id', deleteOrder);

// Delivery endpoints
router.post('/:id/delivery', addDeliveryData);
router.get('/:id/delivery', getDeliveryData);
router.post('/:id/confirm-delivery', confirmDelivery);

module.exports = router;
