const { HenType } = require('../models');
const catchAsync = require('../utils/catchAsync');
const ApiError = require('../utils/ApiError');
const { syncRateNames } = require('./rateNameController');
const { createWithSequentialCode } = require('../utils/codeGenerator');

/**
 * Create a new hen type. When no code is supplied one is auto-generated in
 * sequence (HN001, HN002, ...).
 */
const createHenType = catchAsync(async (req, res) => {
    const henType = await createWithSequentialCode(HenType, req.body, { prefix: 'HN' });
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
