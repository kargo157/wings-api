const express = require('express');
const {
    createOrder,
    getAllOrders,
    getOrderById,
    updateOrder,
    deleteOrder,
    approveOrder,
    addDeliveryData,
    getDeliveryData,
    bulkAssignPoultryOrder,
    getEstimation,
} = require('../controllers/orderController');
const validate = require('../middleware/validate');
const orderValidation = require('../validations/orderValidation');

const router = express.Router();

router.post('/', validate(orderValidation.createOrder), createOrder);
router.get('/', getAllOrders);

// Bulk action — must be declared before /:id routes to avoid param capture
router.patch('/bulk-assign-poultry-order', bulkAssignPoultryOrder);

// Daily estimation
router.get('/estimation/today', getEstimation);

router.get('/:id', getOrderById);
router.put('/:id', validate(orderValidation.updateOrder), updateOrder);
router.delete('/:id', deleteOrder);

// Approve order (Approve → Ordered)
router.patch('/:id/approve', validate(orderValidation.approveOrder), approveOrder);

// Delivery endpoints
router.post('/:id/delivery', addDeliveryData);
router.get('/:id/delivery', getDeliveryData);

module.exports = router;
