const express = require('express');
const {
    createVehicle,
    getAllVehicles,
    getVehicleById,
    updateVehicle,
    deleteVehicle,
    getExpiringDocuments,
} = require('../controllers/vehicleController');

const validate = require('../middleware/validate');
const vehicleValidation = require('../validations/vehicleValidation');

const router = express.Router();

router.post('/', validate(vehicleValidation.createVehicle), createVehicle);
router.get('/', getAllVehicles);
router.get('/expiring-documents', getExpiringDocuments);
router.get('/:id', validate({ params: vehicleValidation.updateVehicle.params }), getVehicleById);
router.put('/:id', validate(vehicleValidation.updateVehicle), updateVehicle);
router.delete('/:id', validate({ params: vehicleValidation.updateVehicle.params }), deleteVehicle);

module.exports = router;
