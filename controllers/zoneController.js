const { Zone, Shop } = require('../models');
const catchAsync = require('../utils/catchAsync');
const ApiError = require('../utils/ApiError');

/**
 * Get all zones (alphabetical)
 */
const getAllZones = catchAsync(async (req, res) => {
    const zones = await Zone.findAll({ order: [['name', 'ASC']] });
    res.status(200).json({
        success: true,
        count: zones.length,
        data: zones,
    });
});

/**
 * Get a zone by ID
 */
const getZoneById = catchAsync(async (req, res) => {
    const zone = await Zone.findByPk(req.params.id);
    if (!zone) {
        throw new ApiError(404, 'Zone not found');
    }
    res.status(200).json({ success: true, data: zone });
});

/**
 * Create a new zone
 */
const createZone = catchAsync(async (req, res) => {
    const zone = await Zone.create(req.body);
    res.status(201).json({ success: true, data: zone });
});

/**
 * Update a zone. Renaming a zone also updates every shop that referenced the
 * old name so the catalog and the shops stay in sync.
 */
const updateZone = catchAsync(async (req, res) => {
    const zone = await Zone.findByPk(req.params.id);
    if (!zone) {
        throw new ApiError(404, 'Zone not found');
    }

    const previousName = zone.name;
    await zone.update(req.body);

    if (req.body.name && req.body.name !== previousName) {
        await Shop.update(
            { zone: req.body.name },
            { where: { zone: previousName } }
        );
    }

    res.status(200).json({ success: true, data: zone });
});

/**
 * Delete a zone
 */
const deleteZone = catchAsync(async (req, res) => {
    const zone = await Zone.findByPk(req.params.id);
    if (!zone) {
        throw new ApiError(404, 'Zone not found');
    }
    await zone.destroy();
    res.status(200).json({ success: true, message: 'Zone deleted successfully' });
});

module.exports = {
    getAllZones,
    getZoneById,
    createZone,
    updateZone,
    deleteZone,
};
