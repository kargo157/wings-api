const express = require('express');
const {
    createPoultryOrder,
    getAllPoultryOrders,
    getPoultryOrderById,
    updatePoultryOrder,
    deletePoultryOrder,
} = require('../controllers/poultryOrderController');

const router = express.Router();

router.post('/', createPoultryOrder);
router.get('/', getAllPoultryOrders);
router.get('/:id', getPoultryOrderById);
router.put('/:id', updatePoultryOrder);
router.delete('/:id', deletePoultryOrder);

module.exports = router;
