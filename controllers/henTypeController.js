const { HenType } = require('../models');

// Create a new hen type
exports.createHenType = async (req, res, next) => {
    try {
        const henType = await HenType.create(req.body);
        res.status(201).json({
            success: true,
            data: henType
        });
    } catch (error) {
        next(error);
    }
};

// Get all hen types
exports.getAllHenTypes = async (req, res, next) => {
    try {
        const henTypes = await HenType.findAll();
        res.status(200).json({
            success: true,
            count: henTypes.length,
            data: henTypes
        });
    } catch (error) {
        next(error);
    }
};

// Get hen type by ID
exports.getHenTypeById = async (req, res, next) => {
    try {
        const henType = await HenType.findByPk(req.params.id);

        if (!henType) {
            return res.status(404).json({
                success: false,
                message: 'Hen type not found'
            });
        }

        res.status(200).json({
            success: true,
            data: henType
        });
    } catch (error) {
        next(error);
    }
};

// Update hen type
exports.updateHenType = async (req, res, next) => {
    try {
        const henType = await HenType.findByPk(req.params.id);

        if (!henType) {
            return res.status(404).json({
                success: false,
                message: 'Hen type not found'
            });
        }

        await henType.update(req.body);

        res.status(200).json({
            success: true,
            data: henType
        });
    } catch (error) {
        next(error);
    }
};

// Delete hen type
exports.deleteHenType = async (req, res, next) => {
    try {
        const henType = await HenType.findByPk(req.params.id);

        if (!henType) {
            return res.status(404).json({
                success: false,
                message: 'Hen type not found'
            });
        }

        await henType.destroy();

        res.status(200).json({
            success: true,
            message: 'Hen type deleted successfully'
        });
    } catch (error) {
        next(error);
    }
};
