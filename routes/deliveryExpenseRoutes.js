const express = require('express');
const {
    getAllDeliveryExpenses,
    getDeliveryExpenseById,
    createDeliveryExpense,
    updateDeliveryExpense,
    deleteDeliveryExpense,
} = require('../controllers/DeliveryExpenseController');
const validate = require('../middleware/validate');
const deliveryExpenseValidation = require('../validations/deliveryExpenseValidation');

const router = express.Router();

router.get('/', getAllDeliveryExpenses);
router.get('/:id', getDeliveryExpenseById);
router.post('/', validate(deliveryExpenseValidation.createDeliveryExpense), createDeliveryExpense);
router.put('/:id', validate(deliveryExpenseValidation.updateDeliveryExpense), updateDeliveryExpense);
router.delete('/:id', deleteDeliveryExpense);

module.exports = router;
