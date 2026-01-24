const express = require('express');
const {
  getDemandVsSupplyReport,
  getDeliveryPerformanceReport,
  getShopFulfillmentReport,
  getFarmProductionReport,
} = require('../controllers/reportController');

const router = express.Router();

router.get('/demand-vs-supply', getDemandVsSupplyReport);
router.get('/delivery-performance', getDeliveryPerformanceReport);
router.get('/shop-fulfillment', getShopFulfillmentReport);
router.get('/farm-production', getFarmProductionReport);

module.exports = router;
