const { Shop } = require('../models');
const catchAsync = require('../utils/catchAsync');
const ApiError = require('../utils/ApiError');

/**
 * Create a new shop
 */
const createShop = catchAsync(async (req, res) => {
    const shop = await Shop.create(req.body);
    res.status(201).json({
        success: true,
        data: shop,
    });
});

/**
 * Get all shops
 */
const getAllShops = catchAsync(async (req, res) => {
    const shops = await Shop.findAll();
    res.status(200).json({
        success: true,
        count: shops.length,
        data: shops,
    });
});

/**
 * Get shop by ID
 */
const getShopById = catchAsync(async (req, res) => {
    const shop = await Shop.findByPk(req.params.id);

    if (!shop) {
        throw new ApiError(404, 'Shop not found');
    }

    res.status(200).json({
        success: true,
        data: shop,
    });
});

/**
 * Update shop
 */
const updateShop = catchAsync(async (req, res) => {
    const shop = await Shop.findByPk(req.params.id);

    if (!shop) {
        throw new ApiError(404, 'Shop not found');
    }

    await shop.update(req.body);

    // If discountPrice changes, re-calculate amounts for related orders
    if (req.body.discountPrice !== undefined) {
        const { ShopOrder } = require('../models');
        const { updateOrderAmount } = require('../utils/priceCalculations');

        const orders = await ShopOrder.findAll({ where: { shopId: shop.id } });
        for (const order of orders) {
            await updateOrderAmount(order.orderId).catch(err => console.error('Error auto-syncing amount for shop:', err));
        }
    }

    res.status(200).json({
        success: true,
        data: shop,
    });
});

/**
 * Delete shop (soft delete)
 */
const deleteShop = catchAsync(async (req, res) => {
    const shop = await Shop.findByPk(req.params.id);

    if (!shop) {
        throw new ApiError(404, 'Shop not found');
    }

    await shop.destroy();

    res.status(200).json({
        success: true,
        message: 'Shop deleted successfully',
    });
});

module.exports = {
    createShop,
    getAllShops,
    getShopById,
    updateShop,
    deleteShop,
};
