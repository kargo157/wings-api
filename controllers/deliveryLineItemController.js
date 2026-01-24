const { DeliveryLineItem } = require('../models');
const catchAsync = require('../utils/catchAsync');
const ApiError = require('../utils/ApiError');

/**
 * Get all delivery line items
 */
const getAllDeliveryLineItems = catchAsync(async (req, res) => {
    const lineItems = await DeliveryLineItem.findAll({
        order: [['createdAt', 'DESC']],
    });

    res.status(200).json({
        success: true,
        count: lineItems.length,
        data: lineItems,
    });
});

/**
 * Get delivery line item by ID
 */
const getDeliveryLineItemById = catchAsync(async (req, res) => {
    const lineItem = await DeliveryLineItem.findByPk(req.params.id);

    if (!lineItem) {
        throw new ApiError(404, 'Delivery line item not found');
    }

    res.status(200).json({
        success: true,
        data: lineItem,
    });
});

/**
 * Create a new delivery line item
 */
const createDeliveryLineItem = catchAsync(async (req, res) => {
    const {
        deliveryId,
        shopOrderId,
        stopSequence,
        plannedHenCount,
        plannedWeight,
        status
    } = req.body;

    const lineItem = await DeliveryLineItem.create({
        deliveryId,
        shopOrderId,
        stopSequence,
        plannedHenCount,
        plannedWeight,
        status: status || 'Pending'
    });

    res.status(201).json({
        success: true,
        data: lineItem,
    });
});

/**
 * Update delivery line item
 */
const updateDeliveryLineItem = catchAsync(async (req, res) => {
    const lineItem = await DeliveryLineItem.findByPk(req.params.id);

    if (!lineItem) {
        throw new ApiError(404, 'Delivery line item not found');
    }

    const {
        stopSequence,
        plannedHenCount,
        plannedWeight,
        actualHenCount,
        actualWeight,
        status,
        deliveredAt
    } = req.body;

    await lineItem.update({
        stopSequence,
        plannedHenCount,
        plannedWeight,
        actualHenCount,
        actualWeight,
        status,
        deliveredAt
    });

    const updatedLineItem = await DeliveryLineItem.findByPk(req.params.id);

    res.status(200).json({
        success: true,
        data: updatedLineItem,
    });
});

/**
 * Delete delivery line item
 */
const deleteDeliveryLineItem = catchAsync(async (req, res) => {
    const lineItem = await DeliveryLineItem.findByPk(req.params.id);

    if (!lineItem) {
        throw new ApiError(404, 'Delivery line item not found');
    }

    await lineItem.destroy();

    res.status(200).json({
        success: true,
        message: 'Delivery line item deleted successfully',
    });
});

module.exports = {
    getAllDeliveryLineItems,
    getDeliveryLineItemById,
    createDeliveryLineItem,
    updateDeliveryLineItem,
    deleteDeliveryLineItem,
};
