const express = require('express');
const router = express.Router();
const poultryFarmController = require('../controllers/poultryFarmController');

router.post('/', poultryFarmController.createPoultryFarm);
router.get('/', poultryFarmController.getAllPoultryFarms);
router.get('/:id', poultryFarmController.getPoultryFarmById);
router.put('/:id', poultryFarmController.updatePoultryFarm);
router.delete('/:id', poultryFarmController.deletePoultryFarm);

module.exports = router;
