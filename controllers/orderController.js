const { ShopOrder, ShopOrderDetail, Shop, Vehicle } = require('../models');

// Helper to transform DB order object to the requested API response format
const transformOrderResponse = (order) => {
    const plainOrder = order.get({ plain: true });

    // Ensure deliveryData is parsed/present
    // SQLite JSON comes back as string sometimes depending on Sequelize version, 
    // but usually object if DataTypes.JSON is used.
    let deliveryData = plainOrder.deliveryData || {
        henDeliveries: [],
        amountReceived: 0,
        paymentMethod: '',
        deliveryDate: ''
    };

    if (typeof deliveryData === 'string') {
        try {
            deliveryData = JSON.parse(deliveryData);
        } catch (e) {
            deliveryData = {};
        }
    }

    return {
        orderID: plainOrder.orderId,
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
        deliveryData: deliveryData
    };
};

// Create a new order with order details and delivery data
exports.createOrder = async (req, res, next) => {
    try {
        const {
            orderID,
            shopName, shopCode, status, orderDate, scheduledDeliveryDate, assignedVehicleId,
            orderDetails,
            deliveryData
        } = req.body;

        // Create the order with JSON deliveryData directly
        const order = await ShopOrder.create({
            orderId: orderID,
            shopName,
            shopCode,
            status,
            orderDate,
            scheduledDeliveryDate,
            assignedVehicleId,
            deliveryData: deliveryData || {}
        });

        // Create order details if provided
        if (orderDetails && Array.isArray(orderDetails)) {
            const details = orderDetails.map(detail => ({
                ...detail,
                orderId: order.orderId
            }));
            await ShopOrderDetail.bulkCreate(details);
        }

        // Fetch the complete order with details
        // (No need to include HenDelivery anymore)
        const completeOrder = await ShopOrder.findByPk(order.orderId, {
            include: [
                { model: ShopOrderDetail, as: 'orderDetails' }
            ]
        });

        res.status(201).json({
            success: true,
            data: transformOrderResponse(completeOrder)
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
                { model: ShopOrderDetail, as: 'orderDetails' }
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
                { model: Vehicle, as: 'vehicle' }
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
    try {
        const order = await ShopOrder.findByPk(req.params.id);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        // Directly update fields including deliveryData JSON
        await order.update(req.body);

        const updatedOrder = await ShopOrder.findByPk(req.params.id, {
            include: [
                { model: ShopOrderDetail, as: 'orderDetails' }
            ]
        });

        res.status(200).json({
            success: true,
            data: transformOrderResponse(updatedOrder)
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
    // Redirect logic to updateOrder
    // Simply update the deliveryData field
    req.body = { deliveryData: req.body };
    return exports.updateOrder(req, res, next);
};

exports.getDeliveryData = async (req, res, next) => {
    try {
        const order = await ShopOrder.findByPk(req.params.id);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }
        // Return just the JSON column
        res.status(200).json({
            success: true,
            data: order.deliveryData
        });
    } catch (error) {
        next(error);
    }
};
