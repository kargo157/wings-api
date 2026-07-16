const express = require('express');
const {
    getAllRateNames,
    createRateName,
    updateRateName,
} = require('../controllers/rateNameController');
const validate = require('../middleware/validate');
const {
    createRateName: createRateNameSchema,
    updateRateName: updateRateNameSchema,
} = require('../validations/rateNameValidation');

const router = express.Router();

router.get('/', getAllRateNames);
router.post('/', validate(createRateNameSchema), createRateName);
router.put('/:id', validate(updateRateNameSchema), updateRateName);

module.exports = router;
