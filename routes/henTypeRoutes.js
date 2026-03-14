const express = require('express');
const {
    createHenType,
    getAllHenTypes,
    getHenTypeById,
    updateHenType,
    deleteHenType,
} = require('../controllers/henTypeController');
const validate = require('../middleware/validate');
const { createHenType: createHenTypeSchema, updateHenType: updateHenTypeSchema } = require('../validations/henTypeValidation');

const router = express.Router();

router.post('/', validate(createHenTypeSchema), createHenType);
router.get('/', getAllHenTypes);
router.get('/:id', getHenTypeById);
router.put('/:id', validate(updateHenTypeSchema), updateHenType);
router.delete('/:id', deleteHenType);

module.exports = router;
