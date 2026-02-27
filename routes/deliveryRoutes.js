const express = require('express');
const {
    createDelivery,
    getDeliverySummary,
    getAllDeliveries,
    getDeliveryById,
    updateDelivery,
    deleteDelivery,
} = require('../controllers/deliveryController');

const router = express.Router();

router.post('/', createDelivery);
router.get('/summary', getDeliverySummary);
router.get('/', getAllDeliveries);
router.get('/:id', getDeliveryById);
router.put('/:id', updateDelivery);
router.delete('/:id', deleteDelivery);

module.exports = router;
