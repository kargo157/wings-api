const express = require('express');
const router = express.Router();
const poultryStatsController = require('../controllers/poultryStatsController');

router.route('/')
    .get(poultryStatsController.getPoultryStats);

module.exports = router;
