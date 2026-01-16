const express = require('express');
const {
    createPoultryFarm,
    getAllPoultryFarms,
    getPoultryFarmById,
    updatePoultryFarm,
    deletePoultryFarm,
} = require('../controllers/poultryFarmController');

const router = express.Router();

router.post('/', createPoultryFarm);
router.get('/', getAllPoultryFarms);
router.get('/:id', getPoultryFarmById);
router.put('/:id', updatePoultryFarm);
router.delete('/:id', deletePoultryFarm);

module.exports = router;
