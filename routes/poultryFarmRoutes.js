const express = require('express');
const {
    createPoultryFarm,
    getAllPoultryFarms,
    getPoultryFarmById,
    updatePoultryFarm,
    deletePoultryFarm,
} = require('../controllers/poultryFarmController');
const validate = require('../middleware/validate');
const poultryFarmValidation = require('../validations/poultryFarmValidation');

const router = express.Router();

router.post('/', validate(poultryFarmValidation.createPoultryFarm), createPoultryFarm);
router.get('/', getAllPoultryFarms);
router.get('/:id', getPoultryFarmById);
router.put('/:id', validate(poultryFarmValidation.updatePoultryFarm), updatePoultryFarm);
router.delete('/:id', deletePoultryFarm);

module.exports = router;
