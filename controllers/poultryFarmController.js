const { PoultryFarm } = require('../models');

// Create a new poultry farm
exports.createPoultryFarm = async (req, res, next) => {
    try {
        const farm = await PoultryFarm.create(req.body);
        res.status(201).json({
            success: true,
            data: farm
        });
    } catch (error) {
        next(error);
    }
};

// Get all poultry farms
exports.getAllPoultryFarms = async (req, res, next) => {
    try {
        const farms = await PoultryFarm.findAll();
        res.status(200).json({
            success: true,
            count: farms.length,
            data: farms
        });
    } catch (error) {
        next(error);
    }
};

// Get poultry farm by ID
exports.getPoultryFarmById = async (req, res, next) => {
    try {
        const farm = await PoultryFarm.findByPk(req.params.id);

        if (!farm) {
            return res.status(404).json({
                success: false,
                message: 'Poultry farm not found'
            });
        }

        res.status(200).json({
            success: true,
            data: farm
        });
    } catch (error) {
        next(error);
    }
};

// Update poultry farm
exports.updatePoultryFarm = async (req, res, next) => {
    try {
        const farm = await PoultryFarm.findByPk(req.params.id);

        if (!farm) {
            return res.status(404).json({
                success: false,
                message: 'Poultry farm not found'
            });
        }

        await farm.update(req.body);

        res.status(200).json({
            success: true,
            data: farm
        });
    } catch (error) {
        next(error);
    }
};

// Delete poultry farm
exports.deletePoultryFarm = async (req, res, next) => {
    try {
        const farm = await PoultryFarm.findByPk(req.params.id);

        if (!farm) {
            return res.status(404).json({
                success: false,
                message: 'Poultry farm not found'
            });
        }

        await farm.destroy();

        res.status(200).json({
            success: true,
            message: 'Poultry farm deleted successfully'
        });
    } catch (error) {
        next(error);
    }
};
