const express = require('express');
const {
    getAllDeliveryRoutes,
    getAvailableOrders,
    getDeliveryRouteById,
    assignOrdersToRoute,
    updateDeliveryRoute,
    deleteDeliveryRoute,
    removeOrderFromRoute,
    getDeliveriesByVehicle,
} = require('../controllers/deliveryRouteController');

const router = express.Router();

router.get('/', getAllDeliveryRoutes);
router.get('/available-orders', getAvailableOrders);
router.get('/by-vehicle', getDeliveriesByVehicle);
router.get('/:id', getDeliveryRouteById);
router.post('/', assignOrdersToRoute);
router.put('/:id', updateDeliveryRoute);
router.delete('/order/:orderId', removeOrderFromRoute); // must be before /:id
router.delete('/:id', deleteDeliveryRoute);

module.exports = router;
