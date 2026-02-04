const { Delivery, ShopOrder, PoultryOrder, sequelize } = require('../models');
const catchAsync = require('../utils/catchAsync');
const ApiError = require('../utils/ApiError');
const { updatePoultryOrderDeliveredWeight } = require('../utils/poultryCalculations');



/**
 * Get all deliveries
 */
const getAllDeliveries = catchAsync(async (req, res) => {
    const deliveries = await Delivery.findAll({
        include: [{
            model: ShopOrder,
            as: 'shopOrder',
            attributes: ['orderId', 'orderCode', 'shopName', 'shopCode', 'status'],
        }],
        order: [['createdAt', 'DESC']],
    });

    res.status(200).json({
        success: true,
        count: deliveries.length,
        data: deliveries,
    });
});

/**
 * Get delivery by ID
 */
const getDeliveryById = catchAsync(async (req, res) => {
    const delivery = await Delivery.findByPk(req.params.id, {
        include: [{
            model: ShopOrder,
            as: 'shopOrder',
            attributes: ['orderId', 'orderCode', 'shopName', 'shopCode', 'status', 'orderDate', 'scheduledDeliveryDate'],
        }],
    });

    if (!delivery) {
        throw new ApiError(404, 'Delivery not found');
    }

    res.status(200).json({
        success: true,
        data: delivery,
    });
});

/**
 * Create a new delivery
 */
const createDelivery = catchAsync(async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const {
            orderId,
            ...deliveryData
        } = req.body;

        const delivery = await Delivery.create(deliveryData, { transaction: t });

        if (orderId) {
            const order = await ShopOrder.findByPk(orderId);
            if (order) {
                await order.update({ deliveryId: delivery.id }, { transaction: t });
            }
        }

        await t.commit();

        const completeDelivery = await Delivery.findByPk(delivery.id, {
            include: [{
                model: ShopOrder,
                as: 'shopOrder',
                attributes: ['orderId', 'orderCode', 'shopName', 'shopCode', 'status', 'poultryOrderCode'],
            }],
        });

        if (completeDelivery.shopOrder && completeDelivery.shopOrder.poultryOrderCode) {
            updatePoultryOrderDeliveredWeight(completeDelivery.shopOrder.poultryOrderCode).catch(err =>
                console.error('Failed to update poultry weight:', err)
            );
        }

        res.status(201).json({
            success: true,
            data: completeDelivery,
        });
    } catch (error) {
        await t.rollback();
        throw error;
    }
});

/**
 * Update delivery
 */
const updateDelivery = catchAsync(async (req, res) => {
    const delivery = await Delivery.findByPk(req.params.id);

    if (!delivery) {
        throw new ApiError(404, 'Delivery not found');
    }

    await delivery.update(req.body);

    const updatedDelivery = await Delivery.findByPk(req.params.id, {
        include: [{
            model: ShopOrder,
            as: 'shopOrder',
            attributes: ['orderId', 'orderCode', 'shopName', 'shopCode', 'status', 'poultryOrderCode'],
        }],
    });

    if (updatedDelivery.shopOrder && updatedDelivery.shopOrder.poultryOrderCode) {
        updatePoultryOrderDeliveredWeight(updatedDelivery.shopOrder.poultryOrderCode).catch(err =>
            console.error('Failed to update poultry weight:', err)
        );
    }

    res.status(200).json({
        success: true,
        data: updatedDelivery,
    });
});

/**
 * Delete delivery
 */
const deleteDelivery = catchAsync(async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const delivery = await Delivery.findByPk(req.params.id);

        if (!delivery) {
            throw new ApiError(404, 'Delivery not found');
        }

        const order = await ShopOrder.findOne({ where: { deliveryId: delivery.id } });
        const poultryCode = order ? order.poultryOrderCode : null;

        await ShopOrder.update(
            { deliveryId: null },
            {
                where: { deliveryId: delivery.id },
                transaction: t,
            },
        );

        await delivery.destroy({ transaction: t });

        await t.commit();

        if (poultryCode) {
            updatePoultryOrderDeliveredWeight(poultryCode).catch(err =>
                console.error('Failed to update poultry weight:', err)
            );
        }

        res.status(200).json({
            success: true,
            message: 'Delivery deleted successfully',
        });
    } catch (error) {
        await t.rollback();
        throw error;
    }
});

module.exports = {
    getAllDeliveries,
    getDeliveryById,
    createDelivery,
    updateDelivery,
    deleteDelivery,
};
