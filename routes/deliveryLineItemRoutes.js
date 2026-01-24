const express = require('express');
const {
    getAllDeliveryLineItems,
    getDeliveryLineItemById,
    createDeliveryLineItem,
    updateDeliveryLineItem,
    deleteDeliveryLineItem,
} = require('../controllers/deliveryLineItemController');

const router = express.Router();

router.get('/', getAllDeliveryLineItems);
router.post('/', createDeliveryLineItem);
router.get('/:id', getDeliveryLineItemById);
router.put('/:id', updateDeliveryLineItem);
router.delete('/:id', deleteDeliveryLineItem);

module.exports = router;
