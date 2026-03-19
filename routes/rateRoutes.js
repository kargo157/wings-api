const { Router } = require('express');
const validate = require('../middleware/validate');
const rateValidation = require('../validations/rateValidation');
const controller = require('../controllers/rateController');

const router = Router();

// Create a new rate with details
router.post('/', validate(rateValidation.createRate), controller.createRate);

// Get all rates
router.get('/', controller.getAllRates);

// Get today's rate (must be before /:id to avoid conflict)
router.get('/today', controller.getTodayRate);

// Get rate by ID
router.get('/:id', controller.getRateById);

// Update rate
router.put('/:id', validate(rateValidation.updateRate), controller.updateRate);

// Delete rate
router.delete('/:id', controller.deleteRate);

module.exports = router;
