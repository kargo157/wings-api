const express = require('express');
const {
    createDelivery,
    getDeliverySummary,
    getAllDeliveries,
    getDeliveryById,
    updateDelivery,
    deleteDelivery,
} = require('../controllers/deliveryController');
const validate = require('../middleware/validate');
const deliveryValidation = require('../validations/deliveryValidation');

const router = express.Router();

router.post('/', validate(deliveryValidation.createDelivery), createDelivery);
router.get('/summary', getDeliverySummary);
router.get('/', getAllDeliveries);
router.get('/:id', getDeliveryById);
router.put('/:id', validate(deliveryValidation.updateDelivery), updateDelivery);
router.delete('/:id', deleteDelivery);

module.exports = router;
