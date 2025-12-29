const { Delivery, ShopOrder, sequelize } = require('../models');

// Get all deliveries
exports.getAllDeliveries = async (req, res, next) => {
    try {
        const deliveries = await Delivery.findAll({
            include: [{
                model: ShopOrder,
                as: 'shopOrder',
                attributes: ['orderId', 'orderCode', 'shopName', 'shopCode', 'status']
            }],
            order: [['createdAt', 'DESC']]
        });

        res.status(200).json({
            success: true,
            count: deliveries.length,
            data: deliveries
        });
    } catch (error) {
        next(error);
    }
};

// Get delivery by ID
exports.getDeliveryById = async (req, res, next) => {
    try {
        const delivery = await Delivery.findByPk(req.params.id, {
            include: [{
                model: ShopOrder,
                as: 'shopOrder',
                attributes: ['orderId', 'orderCode', 'shopName', 'shopCode', 'status', 'orderDate', 'scheduledDeliveryDate']
            }]
        });

        if (!delivery) {
            return res.status(404).json({
                success: false,
                message: 'Delivery not found'
            });
        }

        res.status(200).json({
            success: true,
            data: delivery
        });
    } catch (error) {
        next(error);
    }
};

// Create a new delivery
exports.createDelivery = async (req, res, next) => {
    const t = await sequelize.transaction();
    try {
        const {
            henDeliveries,
            amountReceived,
            paymentMethod,
            deliveryDate,
            status,
            orderId // Optional: link to an order
        } = req.body;

        // Create the delivery
        const delivery = await Delivery.create({
            henDeliveries,
            amountReceived,
            paymentMethod,
            deliveryDate,
            status
        }, { transaction: t });

        // If orderId is provided, link it to the order
        if (orderId) {
            const order = await ShopOrder.findByPk(orderId);
            if (order) {
                await order.update({ deliveryId: delivery.id }, { transaction: t });
            }
        }

        await t.commit();

        // Fetch the complete delivery with related order
        const completeDelivery = await Delivery.findByPk(delivery.id, {
            include: [{
                model: ShopOrder,
                as: 'shopOrder',
                attributes: ['orderId', 'orderCode', 'shopName', 'shopCode', 'status']
            }]
        });

        res.status(201).json({
            success: true,
            data: completeDelivery
        });
    } catch (error) {
        await t.rollback();
        next(error);
    }
};

// Update delivery
exports.updateDelivery = async (req, res, next) => {
    try {
        const delivery = await Delivery.findByPk(req.params.id);

        if (!delivery) {
            return res.status(404).json({
                success: false,
                message: 'Delivery not found'
            });
        }

        const {
            henDeliveries,
            amountReceived,
            paymentMethod,
            deliveryDate,
            status
        } = req.body;

        await delivery.update({
            henDeliveries,
            amountReceived,
            paymentMethod,
            deliveryDate,
            status
        });

        // Fetch updated delivery with relations
        const updatedDelivery = await Delivery.findByPk(req.params.id, {
            include: [{
                model: ShopOrder,
                as: 'shopOrder',
                attributes: ['orderId', 'orderCode', 'shopName', 'shopCode', 'status']
            }]
        });

        res.status(200).json({
            success: true,
            data: updatedDelivery
        });
    } catch (error) {
        next(error);
    }
};

// Delete delivery
exports.deleteDelivery = async (req, res, next) => {
    const t = await sequelize.transaction();
    try {
        const delivery = await Delivery.findByPk(req.params.id);

        if (!delivery) {
            return res.status(404).json({
                success: false,
                message: 'Delivery not found'
            });
        }

        // Unlink from any orders before deletion
        await ShopOrder.update(
            { deliveryId: null },
            {
                where: { deliveryId: delivery.id },
                transaction: t
            }
        );

        // Delete the delivery
        await delivery.destroy({ transaction: t });

        await t.commit();

        res.status(200).json({
            success: true,
            message: 'Delivery deleted successfully'
        });
    } catch (error) {
        await t.rollback();
        next(error);
    }
};
