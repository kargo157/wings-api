const { Vehicle } = require('../models');

// Create a new vehicle
exports.createVehicle = async (req, res, next) => {
    try {
        const vehicle = await Vehicle.create(req.body);
        res.status(201).json({
            success: true,
            data: vehicle
        });
    } catch (error) {
        next(error);
    }
};

// Get all vehicles
exports.getAllVehicles = async (req, res, next) => {
    try {
        const vehicles = await Vehicle.findAll();
        res.status(200).json({
            success: true,
            count: vehicles.length,
            data: vehicles
        });
    } catch (error) {
        next(error);
    }
};

// Get vehicle by ID
exports.getVehicleById = async (req, res, next) => {
    try {
        const vehicle = await Vehicle.findByPk(req.params.id);

        if (!vehicle) {
            return res.status(404).json({
                success: false,
                message: 'Vehicle not found'
            });
        }

        res.status(200).json({
            success: true,
            data: vehicle
        });
    } catch (error) {
        next(error);
    }
};

// Update vehicle
exports.updateVehicle = async (req, res, next) => {
    try {
        const vehicle = await Vehicle.findByPk(req.params.id);

        if (!vehicle) {
            return res.status(404).json({
                success: false,
                message: 'Vehicle not found'
            });
        }

        await vehicle.update(req.body);

        res.status(200).json({
            success: true,
            data: vehicle
        });
    } catch (error) {
        next(error);
    }
};

// Delete vehicle (soft delete)
exports.deleteVehicle = async (req, res, next) => {
    try {
        const vehicle = await Vehicle.findByPk(req.params.id);

        if (!vehicle) {
            return res.status(404).json({
                success: false,
                message: 'Vehicle not found'
            });
        }

        await vehicle.destroy(); // Soft delete due to paranoid: true

        res.status(200).json({
            success: true,
            message: 'Vehicle deleted successfully'
        });
    } catch (error) {
        next(error);
    }
};
