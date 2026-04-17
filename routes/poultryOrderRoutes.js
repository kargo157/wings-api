const express = require('express');
const {
    createPoultryOrder,
    getAllPoultryOrders,
    getPoultryOrderById,
    updatePoultryOrder,
    deletePoultryOrder,
} = require('../controllers/poultryOrderController');
const validate = require('../middleware/validate');
const poultryOrderValidation = require('../validations/poultryOrderValidation');

const router = express.Router();

router.post('/', validate(poultryOrderValidation.createPoultryOrder), createPoultryOrder);
router.get('/', getAllPoultryOrders);
router.get('/:id', getPoultryOrderById);
router.put('/:id', validate(poultryOrderValidation.updatePoultryOrder), updatePoultryOrder);
router.delete('/:id', deletePoultryOrder);

module.exports = router;
