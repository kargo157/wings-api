const { PoultryFarm } = require('../models');
const catchAsync = require('../utils/catchAsync');
const ApiError = require('../utils/ApiError');
const { createWithSequentialCode } = require('../utils/codeGenerator');

/**
 * Create a new poultry farm. When no code is supplied one is auto-generated
 * in sequence (PH001, PH002, ...).
 */
const createPoultryFarm = catchAsync(async (req, res) => {
    const farm = await createWithSequentialCode(PoultryFarm, req.body, { prefix: 'PH' });
    res.status(201).json({
        success: true,
        data: farm,
    });
});

/**
 * Get all poultry farms
 */
const getAllPoultryFarms = catchAsync(async (req, res) => {
    const farms = await PoultryFarm.findAll();
    res.status(200).json({
        success: true,
        count: farms.length,
        data: farms,
    });
});

/**
 * Get poultry farm by ID
 */
const getPoultryFarmById = catchAsync(async (req, res) => {
    const farm = await PoultryFarm.findByPk(req.params.id);

    if (!farm) {
        throw new ApiError(404, 'Poultry farm not found');
    }

    res.status(200).json({
        success: true,
        data: farm,
    });
});

/**
 * Update poultry farm
 */
const updatePoultryFarm = catchAsync(async (req, res) => {
    const farm = await PoultryFarm.findByPk(req.params.id);

    if (!farm) {
        throw new ApiError(404, 'Poultry farm not found');
    }

    await farm.update(req.body);

    res.status(200).json({
        success: true,
        data: farm,
    });
});

/**
 * Delete poultry farm
 */
const deletePoultryFarm = catchAsync(async (req, res) => {
    const farm = await PoultryFarm.findByPk(req.params.id);

    if (!farm) {
        throw new ApiError(404, 'Poultry farm not found');
    }

    await farm.destroy();

    res.status(200).json({
        success: true,
        message: 'Poultry farm deleted successfully',
    });
});

module.exports = {
    createPoultryFarm,
    getAllPoultryFarms,
    getPoultryFarmById,
    updatePoultryFarm,
    deletePoultryFarm,
};
