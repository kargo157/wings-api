const express = require('express');
const {
    getAllDeliveryExpenses,
    getDeliveryExpenseById,
    createDeliveryExpense,
    updateDeliveryExpense,
    deleteDeliveryExpense,
} = require('../controllers/DeliveryExpenseController');

const router = express.Router();

router.get('/', getAllDeliveryExpenses);
router.get('/:id', getDeliveryExpenseById);
router.post('/', createDeliveryExpense);
router.put('/:id', updateDeliveryExpense);
router.delete('/:id', deleteDeliveryExpense);

module.exports = router;
