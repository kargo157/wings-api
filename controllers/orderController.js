const { ShopOrder, ShopOrderDetail, HenDelivery, Shop, Vehicle } = require('../models');

// Create a new order with order details
exports.createOrder = async (req, res, next) => {
    try {
        const { orderDetails, ...orderData } = req.body;

        // Create the order
        const order = await ShopOrder.create(orderData);

        // Create order details if provided
        if (orderDetails && Array.isArray(orderDetails)) {
            const details = orderDetails.map(detail => ({
                ...detail,
                orderId: order.orderId
            }));
            await ShopOrderDetail.bulkCreate(details);
        }

        // Fetch the complete order with details
        const completeOrder = await ShopOrder.findByPk(order.orderId, {
            include: [
                { model: Shop, as: 'shop' },
                { model: Vehicle, as: 'vehicle' },
                { model: ShopOrderDetail, as: 'orderDetails' }
            ]
        });

        res.status(201).json({
            success: true,
            data: completeOrder
        });
    } catch (error) {
        next(error);
    }
};

// Get all orders with eager loading
exports.getAllOrders = async (req, res, next) => {
    try {
        const orders = await ShopOrder.findAll({
            include: [
                { model: Shop, as: 'shop' },
                { model: Vehicle, as: 'vehicle' },
                { model: ShopOrderDetail, as: 'orderDetails' }
            ]
        });

        res.status(200).json({
            success: true,
            count: orders.length,
            data: orders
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
                { model: Shop, as: 'shop' },
                { model: Vehicle, as: 'vehicle' },
                { model: ShopOrderDetail, as: 'orderDetails' },
                { model: HenDelivery, as: 'deliveries' }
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
            data: order
        });
    } catch (error) {
        next(error);
    }
};

// Update order (status, schedule, assigned vehicle)
exports.updateOrder = async (req, res, next) => {
    try {
        const order = await ShopOrder.findByPk(req.params.id);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        await order.update(req.body);

        // Fetch updated order with all relations
        const updatedOrder = await ShopOrder.findByPk(req.params.id, {
            include: [
                { model: Shop, as: 'shop' },
                { model: Vehicle, as: 'vehicle' },
                { model: ShopOrderDetail, as: 'orderDetails' }
            ]
        });

        res.status(200).json({
            success: true,
            data: updatedOrder
        });
    } catch (error) {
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

        await order.destroy(); // Soft delete due to paranoid: true

        res.status(200).json({
            success: true,
            message: 'Order deleted successfully'
        });
    } catch (error) {
        next(error);
    }
};

// Add delivery data to an order
exports.addDeliveryData = async (req, res, next) => {
    try {
        const order = await ShopOrder.findByPk(req.params.id);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        // Create delivery record
        const delivery = await HenDelivery.create({
            ...req.body,
            orderId: req.params.id
        });

        res.status(201).json({
            success: true,
            data: delivery
        });
    } catch (error) {
        next(error);
    }
};

// Get delivery data for an order
exports.getDeliveryData = async (req, res, next) => {
    try {
        const order = await ShopOrder.findByPk(req.params.id);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        const deliveries = await HenDelivery.findAll({
            where: { orderId: req.params.id }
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
