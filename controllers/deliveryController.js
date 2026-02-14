const { Delivery, ShopOrder, PoultryOrder, Vehicle, sequelize } = require('../models');
const catchAsync = require('../utils/catchAsync');
const ApiError = require('../utils/ApiError');
const { updatePoultryOrderDeliveredWeight } = require('../utils/poultryCalculations');
const { updateOrderAmount } = require('../utils/priceCalculations');



/**
 * Get all deliveries
 */
const getAllDeliveries = catchAsync(async (req, res) => {
    const deliveries = await Delivery.findAll({
        include: [{
            model: ShopOrder,
            as: 'order',
            include: [{
                model: Vehicle,
                as: 'vehicle',
                attributes: ['registrationNumber']
            }],
            attributes: ['orderId', 'orderCode', 'shopName', 'shopCode'],
        }],
        order: [['createdAt', 'DESC']],
    });

    const transformedDeliveries = deliveries.map(d => {
        const delivery = d.toJSON();
        if (delivery.order && delivery.order.vehicle) {
            delivery.order.assignedVehicleNo = delivery.order.vehicle.registrationNumber;
            delete delivery.order.vehicle;
        }
        return delivery;
    });

    res.status(200).json({
        success: true,
        count: transformedDeliveries.length,
        data: transformedDeliveries,
    });
});

/**
 * Get delivery by ID
 */
const getDeliveryById = catchAsync(async (req, res) => {
    const delivery = await Delivery.findByPk(req.params.id, {
        include: [{
            model: ShopOrder,
            as: 'order',
            include: [{
                model: Vehicle,
                as: 'vehicle',
                attributes: ['registrationNumber']
            }],
            attributes: ['orderId', 'orderCode', 'shopName', 'shopCode', 'orderDate', 'scheduledDeliveryDate'],
        }],
    });

    if (!delivery) {
        throw new ApiError(404, 'Delivery not found');
    }

    const transformedDelivery = delivery.toJSON();
    if (transformedDelivery.order && transformedDelivery.order.vehicle) {
        transformedDelivery.order.assignedVehicleNo = transformedDelivery.order.vehicle.registrationNumber;
        delete transformedDelivery.order.vehicle;
    }

    res.status(200).json({
        success: true,
        data: transformedDelivery,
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

        if (!orderId) {
            throw new ApiError(400, 'Order ID is required');
        }

        const delivery = await Delivery.create({
            ...deliveryData,
            orderId: orderId
        }, { transaction: t });

        await t.commit();

        const completeDelivery = await Delivery.findByPk(delivery.id, {
            include: [{
                model: ShopOrder,
                as: 'order',
                include: [{
                    model: Vehicle,
                    as: 'vehicle',
                    attributes: ['registrationNumber']
                }],
                attributes: ['orderId', 'orderCode', 'shopName', 'shopCode', 'poultryOrderCode'],
            }],
        });

        if (completeDelivery.order && completeDelivery.order.poultryOrderCode) {
            updatePoultryOrderDeliveredWeight(completeDelivery.order.poultryOrderCode).catch(err =>
                console.error('Failed to update poultry weight:', err)
            );
            // Also update amount
            updateOrderAmount(completeDelivery.order.orderId).catch(err =>
                console.error('Failed to update order amount:', err)
            );
        }

        const transformedDelivery = completeDelivery.toJSON();
        if (transformedDelivery.order && transformedDelivery.order.vehicle) {
            transformedDelivery.order.assignedVehicleNo = transformedDelivery.order.vehicle.registrationNumber;
            delete transformedDelivery.order.vehicle;
        }

        res.status(201).json({
            success: true,
            data: transformedDelivery,
        });
    } catch (error) {
        if (!t.finished) {
            await t.rollback();
        }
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
            as: 'order',
            include: [{
                model: Vehicle,
                as: 'vehicle',
                attributes: ['registrationNumber']
            }],
            attributes: ['orderId', 'orderCode', 'shopName', 'shopCode', 'poultryOrderCode'],
        }],
    });

    if (updatedDelivery.order && updatedDelivery.order.poultryOrderCode) {
        updatePoultryOrderDeliveredWeight(updatedDelivery.order.poultryOrderCode).catch(err =>
            console.error('Failed to update poultry weight:', err)
        );
        // Also update amount
        updateOrderAmount(updatedDelivery.order.orderId).catch(err =>
            console.error('Failed to update order amount:', err)
        );
    }

    const transformedDelivery = updatedDelivery.toJSON();
    if (transformedDelivery.order && transformedDelivery.order.vehicle) {
        transformedDelivery.order.assignedVehicleNo = transformedDelivery.order.vehicle.registrationNumber;
        delete transformedDelivery.order.vehicle;
    }

    res.status(200).json({
        success: true,
        data: transformedDelivery,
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

        // Get order details for recalculation before deletion
        const order = await ShopOrder.findByPk(delivery.orderId);
        const poultryCode = order ? order.poultryOrderCode : null;

        await delivery.destroy({ transaction: t });

        await t.commit();

        if (poultryCode) {
            updatePoultryOrderDeliveredWeight(poultryCode).catch(err =>
                console.error('Failed to update poultry weight:', err)
            );
        }

        // Also update amount if order exists
        if (order) {
            updateOrderAmount(order.orderId).catch(err =>
                console.error('Failed to update order amount:', err)
            );
        }

        res.status(200).json({
            success: true,
            message: 'Delivery deleted successfully',
        });
    } catch (error) {
        if (!t.finished) {
            await t.rollback();
        }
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
