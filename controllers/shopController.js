const { Shop } = require('../models');

// Create a new shop
exports.createShop = async (req, res, next) => {
    try {
        const shop = await Shop.create(req.body);
        res.status(201).json({
            success: true,
            data: shop
        });
    } catch (error) {
        next(error);
    }
};

// Get all shops
exports.getAllShops = async (req, res, next) => {
    try {
        const shops = await Shop.findAll();
        res.status(200).json({
            success: true,
            count: shops.length,
            data: shops
        });
    } catch (error) {
        next(error);
    }
};

// Get shop by ID
exports.getShopById = async (req, res, next) => {
    try {
        const shop = await Shop.findByPk(req.params.id);

        if (!shop) {
            return res.status(404).json({
                success: false,
                message: 'Shop not found'
            });
        }

        res.status(200).json({
            success: true,
            data: shop
        });
    } catch (error) {
        next(error);
    }
};

// Update shop
exports.updateShop = async (req, res, next) => {
    try {
        const shop = await Shop.findByPk(req.params.id);

        if (!shop) {
            return res.status(404).json({
                success: false,
                message: 'Shop not found'
            });
        }

        await shop.update(req.body);

        res.status(200).json({
            success: true,
            data: shop
        });
    } catch (error) {
        next(error);
    }
};

// Delete shop (soft delete)
exports.deleteShop = async (req, res, next) => {
    try {
        const shop = await Shop.findByPk(req.params.id);

        if (!shop) {
            return res.status(404).json({
                success: false,
                message: 'Shop not found'
            });
        }

        await shop.destroy(); // Soft delete due to paranoid: true

        res.status(200).json({
            success: true,
            message: 'Shop deleted successfully'
        });
    } catch (error) {
        next(error);
    }
};
