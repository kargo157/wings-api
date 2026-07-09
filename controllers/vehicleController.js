const { Vehicle } = require('../models');
const catchAsync = require('../utils/catchAsync');
const ApiError = require('../utils/ApiError');

/**
 * Create a new vehicle
 */
const createVehicle = catchAsync(async (req, res) => {
    const vehicle = await Vehicle.create(req.body);
    res.status(201).json({
        success: true,
        data: vehicle,
    });
});

/**
 * Get all vehicles
 */
const getAllVehicles = catchAsync(async (req, res) => {
    const vehicles = await Vehicle.findAll();
    res.status(200).json({
        success: true,
        count: vehicles.length,
        data: vehicles,
    });
});

/**
 * Get vehicle by ID
 */
const getVehicleById = catchAsync(async (req, res) => {
    const vehicle = await Vehicle.findByPk(req.params.id);

    if (!vehicle) {
        throw new ApiError(404, 'Vehicle not found');
    }

    res.status(200).json({
        success: true,
        data: vehicle,
    });
});

/**
 * Update vehicle
 */
const updateVehicle = catchAsync(async (req, res) => {
    const vehicle = await Vehicle.findByPk(req.params.id);

    if (!vehicle) {
        throw new ApiError(404, 'Vehicle not found');
    }

    await vehicle.update(req.body);

    res.status(200).json({
        success: true,
        data: vehicle,
    });
});

/**
 * Delete vehicle (soft delete)
 */
const deleteVehicle = catchAsync(async (req, res) => {
    const vehicle = await Vehicle.findByPk(req.params.id);

    if (!vehicle) {
        throw new ApiError(404, 'Vehicle not found');
    }

    await vehicle.destroy();

    res.status(200).json({
        success: true,
        message: 'Vehicle deleted successfully',
    });
});

/**
 * GET /api/vehicles/expiring-documents?days=30
 * Vehicle compliance documents (service, insurance, FC, tax, permit,
 * pollution, state permits) already expired or expiring within `days`.
 */
const getExpiringDocuments = catchAsync(async (req, res) => {
    const { Op } = require('sequelize');
    const { collectExpiringDocuments } = require('./dashboardController');

    const days = Math.min(Math.max(parseInt(req.query.days, 10) || 30, 1), 365);
    const vehicles = await Vehicle.findAll({ where: { status: { [Op.ne]: 'Inactive' } } });
    const documents = collectExpiringDocuments(vehicles, days);

    res.status(200).json({
        success: true,
        count: documents.length,
        data: documents,
    });
});

module.exports = {
    createVehicle,
    getAllVehicles,
    getVehicleById,
    updateVehicle,
    deleteVehicle,
    getExpiringDocuments,
};
