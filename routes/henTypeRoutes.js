const express = require('express');
const {
    createHenType,
    getAllHenTypes,
    getHenTypeById,
    updateHenType,
    deleteHenType,
} = require('../controllers/henTypeController');

const router = express.Router();

router.post('/', createHenType);
router.get('/', getAllHenTypes);
router.get('/:id', getHenTypeById);
router.put('/:id', updateHenType);
router.delete('/:id', deleteHenType);

module.exports = router;
