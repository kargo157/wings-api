const { ShopOrder, ShopOrderDetail, Shop, Vehicle, Delivery, sequelize } = require('../models');
const { Op } = require('sequelize');

// Helper to transform DB order object to the requested API response format
const transformOrderResponse = (order) => {
    const plainOrder = order.get({ plain: true });

    return {
        orderID: plainOrder.orderId,
        orderCode: plainOrder.orderCode,
        shopName: plainOrder.shopName,
        shopCode: plainOrder.shopCode,
        status: plainOrder.status,
        orderDate: plainOrder.orderDate,
        scheduledDeliveryDate: plainOrder.scheduledDeliveryDate,
        assignedVehicleId: plainOrder.assignedVehicleId,
        orderDetails: plainOrder.orderDetails ? plainOrder.orderDetails.map(detail => ({
            henType: detail.henType,
            birdCount: detail.birdCount,
            weightKg: detail.weightKg
        })) : [],
        deliveryData: plainOrder.delivery || null
    };
};

// Create a new order with order details and delivery data
exports.createOrder = async (req, res, next) => {
    const t = await sequelize.transaction();
    try {
        const {
            shopName, shopCode, status, orderDate, scheduledDeliveryDate, assignedVehicleId,
            orderDetails,
            deliveryData
        } = req.body;

        // 1. Generate orderCode (SHOPCODE-SEQUENCE)
        // Find the count of orders for this shop to determine the sequence
        const orderCount = await ShopOrder.count({
            where: { shopCode: shopCode },
            paranoid: false // Count even soft-deleted for unique sequence
        });
        const orderCode = `${shopCode}-${orderCount + 1}`;

        // 2. Handle Delivery creation if deliveryData is provided
        let deliveryId = null;
        if (deliveryData && Object.keys(deliveryData).length > 0) {
            const delivery = await Delivery.create(deliveryData, { transaction: t });
            deliveryId = delivery.id;
        }

        // 3. Create the order
        const order = await ShopOrder.create({
            shopName,
            shopCode,
            orderCode,
            status,
            orderDate,
            scheduledDeliveryDate,
            assignedVehicleId,
            deliveryId
        }, { transaction: t });

        // 4. Create order details if provided
        if (orderDetails && Array.isArray(orderDetails)) {
            const details = orderDetails.map(detail => ({
                ...detail,
                orderId: order.orderId
            }));
            await ShopOrderDetail.bulkCreate(details, { transaction: t });
        }

        await t.commit();

        // Fetch the complete order with details and delivery
        const completeOrder = await ShopOrder.findByPk(order.orderId, {
            include: [
                { model: ShopOrderDetail, as: 'orderDetails' },
                { model: Delivery, as: 'delivery' }
            ]
        });

        res.status(201).json({
            success: true,
            data: transformOrderResponse(completeOrder)
        });
    } catch (error) {
        await t.rollback();
        next(error);
    }
};

// Get all orders with eager loading
exports.getAllOrders = async (req, res, next) => {
    try {
        const orders = await ShopOrder.findAll({
            include: [
                { model: ShopOrderDetail, as: 'orderDetails' },
                { model: Delivery, as: 'delivery' }
            ],
            order: [['orderDate', 'DESC']]
        });

        // Transform all orders to the requested format
        const transformedOrders = orders.map(order => transformOrderResponse(order));

        res.status(200).json({
            success: true,
            count: transformedOrders.length,
            data: transformedOrders
        });
    } catch (error) {
        next(error);
    }
};

// Get order by ID with all related data
exports.getOrderById = async (req, res, next) => {
    try {
        const order = await ShopOrder.findByPk(req.params.id, {
            include: [
                { model: ShopOrderDetail, as: 'orderDetails' },
                { model: Shop, as: 'shop' },
                { model: Vehicle, as: 'vehicle' },
                { model: Delivery, as: 'delivery' }
            ]
        });

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        res.status(200).json({
            success: true,
            data: transformOrderResponse(order)
        });
    } catch (error) {
        next(error);
    }
};

// Update order
exports.updateOrder = async (req, res, next) => {
    const t = await sequelize.transaction();
    try {
        const order = await ShopOrder.findByPk(req.params.id, {
            include: [{ model: Delivery, as: 'delivery' }]
        });

        if (!order) {
            await t.rollback();
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        const { deliveryData, ...orderData } = req.body;

        // Update basic order data
        await order.update(orderData, { transaction: t });

        // Update or create delivery data
        if (deliveryData) {
            if (order.deliveryId) {
                const delivery = await Delivery.findByPk(order.deliveryId);
                await delivery.update(deliveryData, { transaction: t });
            } else {
                const delivery = await Delivery.create(deliveryData, { transaction: t });
                await order.update({ deliveryId: delivery.id }, { transaction: t });
            }
        }

        await t.commit();

        const updatedOrder = await ShopOrder.findByPk(req.params.id, {
            include: [
                { model: ShopOrderDetail, as: 'orderDetails' },
                { model: Delivery, as: 'delivery' }
            ]
        });

        res.status(200).json({
            success: true,
            data: transformOrderResponse(updatedOrder)
        });
    } catch (error) {
        await t.rollback();
        next(error);
    }
};

// Delete order (soft delete)
exports.deleteOrder = async (req, res, next) => {
    try {
        const order = await ShopOrder.findByPk(req.params.id);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        await order.destroy(); // Soft delete

        res.status(200).json({
            success: true,
            message: 'Order deleted successfully'
        });
    } catch (error) {
        next(error);
    }
};

exports.addDeliveryData = async (req, res, next) => {
    // Simply update the deliveryData field via updateOrder logic
    req.body = { deliveryData: req.body };
    return exports.updateOrder(req, res, next);
};

exports.getDeliveryData = async (req, res, next) => {
    try {
        const order = await ShopOrder.findByPk(req.params.id, {
            include: [{ model: Delivery, as: 'delivery' }]
        });

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        res.status(200).json({
            success: true,
            data: order.delivery || null
        });
    } catch (error) {
        next(error);
    }
};
