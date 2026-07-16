const { HenType } = require('../models');
const catchAsync = require('../utils/catchAsync');
const ApiError = require('../utils/ApiError');
const { syncRateNames } = require('./rateNameController');

/**
 * Create a new hen type
 */
const createHenType = catchAsync(async (req, res) => {
    const henType = await HenType.create(req.body);
    await syncRateNames(henType.rates);
    res.status(201).json({
        success: true,
        data: henType,
    });
});

/**
 * Get all hen types
 */
const getAllHenTypes = catchAsync(async (req, res) => {
    const henTypes = await HenType.findAll();
    res.status(200).json({
        success: true,
        count: henTypes.length,
        data: henTypes,
    });
});

/**
 * Get hen type by ID
 */
const getHenTypeById = catchAsync(async (req, res) => {
    const henType = await HenType.findByPk(req.params.id);

    if (!henType) {
        throw new ApiError(404, 'Hen type not found');
    }

    res.status(200).json({
        success: true,
        data: henType,
    });
});

/**
 * Update hen type
 */
const updateHenType = catchAsync(async (req, res) => {
    const henType = await HenType.findByPk(req.params.id);

    if (!henType) {
        throw new ApiError(404, 'Hen type not found');
    }

    await henType.update(req.body);
    await syncRateNames(henType.rates);

    res.status(200).json({
        success: true,
        data: henType,
    });
});

/**
 * Delete hen type
 */
const deleteHenType = catchAsync(async (req, res) => {
    const henType = await HenType.findByPk(req.params.id);

    if (!henType) {
        throw new ApiError(404, 'Hen type not found');
    }

    await henType.destroy();

    res.status(200).json({
        success: true,
        message: 'Hen type deleted successfully',
    });
});

module.exports = {
    createHenType,
    getAllHenTypes,
    getHenTypeById,
    updateHenType,
    deleteHenType,
};
