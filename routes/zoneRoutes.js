const express = require('express');
const {
    getAllZones,
    getZoneById,
    createZone,
    updateZone,
    deleteZone,
} = require('../controllers/zoneController');
const validate = require('../middleware/validate');
const {
    createZone: createZoneSchema,
    updateZone: updateZoneSchema,
} = require('../validations/zoneValidation');

const router = express.Router();

router.get('/', getAllZones);
router.post('/', validate(createZoneSchema), createZone);
router.get('/:id', getZoneById);
router.put('/:id', validate(updateZoneSchema), updateZone);
router.delete('/:id', deleteZone);

module.exports = router;
