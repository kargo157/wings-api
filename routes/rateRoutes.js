const { Router } = require('express');
const controller = require('../controllers/rateController');

const router = Router();

// Create a new rate with details
router.post('/', controller.createRate);

// Get all rates
router.get('/', controller.getAllRates);

// Get rate by ID
router.get('/:id', controller.getRateById);

// Update rate
router.put('/:id', controller.updateRate);

// Delete rate
router.delete('/:id', controller.deleteRate);

module.exports = router;
