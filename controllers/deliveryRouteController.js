const { Delivery, ShopOrder, PoultryOrder, Vehicle, Shop, User, sequelize } = require('../models');
const catchAsync = require('../utils/catchAsync');
const ApiError = require('../utils/ApiError');
const { Op } = require('sequelize');
const { updatePoultryOrderDeliveredWeight, updatePoultryOrderStatus } = require('../utils/poultryCalculations');
const { updateOrderAmount } = require('../utils/priceCalculations');

/**
 * Get all delivery routes (Grouped by PoultryOrder)
 */
const getAllDeliveryRoutes = catchAsync(async (req, res) => {
    const poultryOrders = await PoultryOrder.findAll({
        include: [{
            model: Vehicle,
            as: 'vehicle',
            attributes: ['registrationNumber']
        }],
        order: [['createdAt', 'DESC']]
    });

    const routes = await Promise.all(poultryOrders.map(async (po) => {
        const orders = await ShopOrder.findAll({
            where: { poultryOrderCode: po.poultryOrderCode },
            include: [{
                model: Delivery,
                as: 'delivery'
            }]
        });

        const route = po.toJSON();
        route.assignedOrders = orders;
        route.orderCount = orders.length;

        // Calculate progress
        const completedCount = orders.filter(o => o.delivery).length;
        route.status = orders.length === 0 ? 'Pending' :
            completedCount === orders.length ? 'Completed' : 'In Progress';
        route.progress = orders.length === 0 ? 0 : Math.round((completedCount / orders.length) * 100);

        return route;
    }));

    res.status(200).json({
        success: true,
        count: routes.length,
        data: routes
    });
});

/**
 * Get available shops/orders for assignment
 */
const getAvailableOrders = catchAsync(async (req, res) => {
    const orders = await ShopOrder.findAll({
        where: {
            poultryOrderCode: null
        },
        include: [{
            model: Shop,
            as: 'shop'
        }],
        order: [['orderDate', 'ASC']]
    });

    res.status(200).json({
        success: true,
        count: orders.length,
        data: orders
    });
});

/**
 * Get specific delivery route details
 */
const getDeliveryRouteById = catchAsync(async (req, res) => {
    const poultryOrder = await PoultryOrder.findByPk(req.params.id, {
        include: [{
            model: Vehicle,
            as: 'vehicle'
        }]
    });

    if (!poultryOrder) {
        throw new ApiError(404, 'Delivery Route (Poultry Order) not found');
    }

    const orders = await ShopOrder.findAll({
        where: { poultryOrderCode: poultryOrder.poultryOrderCode },
        include: [
            { model: Delivery, as: 'delivery' },
            { model: Shop, as: 'shop' }
        ]
    });

    const route = poultryOrder.toJSON();
    route.assignedOrders = orders;

    res.status(200).json({
        success: true,
        data: route
    });
});

/**
 * Assign orders to a delivery route
 */
const assignOrdersToRoute = catchAsync(async (req, res) => {
    const { poultryOrderCode, orderIds } = req.body;

    if (!poultryOrderCode) {
        throw new ApiError(400, 'Poultry Order Code is required');
    }

    if (!orderIds || !Array.isArray(orderIds) || orderIds.length === 0) {
        throw new ApiError(400, 'A non-empty list of Order IDs is required');
    }

    const poultryOrder = await PoultryOrder.findOne({
        where: { poultryOrderCode }
    });

    if (!poultryOrder) {
        throw new ApiError(404, 'Poultry Order not found');
    }

    if (!poultryOrder.vehicleId) {
        throw new ApiError(400, 'Poultry Order must have a vehicle assigned');
    }

    const t = await sequelize.transaction();

    try {
        // Verify all orders exist and are not already assigned
        const orders = await ShopOrder.findAll({
            where: { orderId: orderIds },
            transaction: t
        });

        if (orders.length !== orderIds.length) {
            throw new ApiError(400, 'Some order IDs are invalid');
        }

        const alreadyAssigned = orders.filter(o => o.poultryOrderCode && o.poultryOrderCode !== poultryOrderCode);
        if (alreadyAssigned.length > 0) {
            throw new ApiError(400, `Some orders are already assigned to other routes: ${alreadyAssigned.map(o => o.orderCode).join(', ')}`);
        }

        // Update all selected orders
        await ShopOrder.update(
            {
                poultryOrderCode: poultryOrder.poultryOrderCode,
                assignedVehicleId: poultryOrder.vehicleId,
                driverId: poultryOrder.driverId,
                status: 'Out For Delivery'
            },
            {
                where: { orderId: orderIds },
                transaction: t
            }
        );

        await t.commit();
    } catch (error) {
        await t.rollback();
        throw error;
    }

    // Update PoultryOrder status and weight in background (after transaction)
    updatePoultryOrderDeliveredWeight(poultryOrder.poultryOrderCode).catch(err =>
        console.error('Failed to update poultry weight:', err)
    );
    updatePoultryOrderStatus(poultryOrder.poultryOrderCode).catch(err =>
        console.error('Failed to update poultry status:', err)
    );

    res.status(200).json({
        success: true,
        message: 'Orders assigned to route successfully'
    });
});


/**
 * Remove an order from a route
 */
const removeOrderFromRoute = catchAsync(async (req, res) => {
    const { orderId } = req.params;

    const order = await ShopOrder.findByPk(orderId);
    if (!order) {
        throw new ApiError(404, 'Order not found');
    }

    if (order.status === 'Delivered') {
        throw new ApiError(400, 'Cannot remove an already delivered order from route');
    }

    const oldPoultryOrderCode = order.poultryOrderCode;

    await order.update({
        poultryOrderCode: null,
        assignedVehicleId: null,
        driverId: null,
        status: 'Ordered'
    });

    if (oldPoultryOrderCode) {
        updatePoultryOrderDeliveredWeight(oldPoultryOrderCode).catch(err =>
            console.error('Failed to update poultry weight:', err)
        );
        updatePoultryOrderStatus(oldPoultryOrderCode).catch(err =>
            console.error('Failed to update poultry status:', err)
        );
    }




    res.status(200).json({
        success: true,
        message: 'Order removed from route successfully'
    });
});

/**
 * Update a delivery route (vehicle, driver, or shops)
 */
const updateDeliveryRoute = catchAsync(async (req, res) => {
    const { id } = req.params;
    const { vehicleId, driverId, orderIds } = req.body;

    const poultryOrder = await PoultryOrder.findByPk(id);
    if (!poultryOrder) {
        throw new ApiError(404, 'Delivery Route (Poultry Order) not found');
    }

    const t = await sequelize.transaction();

    try {
        // Get current assigned orders
        const currentOrders = await ShopOrder.findAll({
            where: { poultryOrderCode: poultryOrder.poultryOrderCode },
            transaction: t
        });

        // Check if any order has been delivered
        const deliveredOrders = currentOrders.filter(o => o.status === 'Delivered');
        if (deliveredOrders.length > 0) {
            throw new ApiError(400, 'Cannot modify route with delivered orders. Please create a new route.');
        }

        // Update poultry order if vehicle or driver changed
        const updates = {};
        if (vehicleId !== undefined) updates.vehicleId = vehicleId;
        if (driverId !== undefined) updates.driverId = driverId;

        if (Object.keys(updates).length > 0) {
            await poultryOrder.update(updates, { transaction: t });
        }

        // If orderIds provided, update shop assignments
        if (orderIds && Array.isArray(orderIds)) {
            // Unassign current orders
            await ShopOrder.update(
                {
                    poultryOrderCode: null,
                    assignedVehicleId: null,
                    driverId: null,
                    status: 'Ordered'
                },
                {
                    where: { poultryOrderCode: poultryOrder.poultryOrderCode },
                    transaction: t
                }
            );

            // Assign new orders if any
            if (orderIds.length > 0) {
                // Verify all new orders exist
                const newOrders = await ShopOrder.findAll({
                    where: { orderId: orderIds },
                    transaction: t
                });

                if (newOrders.length !== orderIds.length) {
                    throw new ApiError(400, 'Some order IDs are invalid');
                }

                const alreadyAssigned = newOrders.filter(o => o.poultryOrderCode && o.poultryOrderCode !== poultryOrder.poultryOrderCode);
                if (alreadyAssigned.length > 0) {
                    throw new ApiError(400, `Some orders are already assigned to other routes: ${alreadyAssigned.map(o => o.orderCode).join(', ')}`);
                }

                await ShopOrder.update(
                    {
                        poultryOrderCode: poultryOrder.poultryOrderCode,
                        assignedVehicleId: poultryOrder.vehicleId,
                        driverId: poultryOrder.driverId,
                        status: 'Out For Delivery'
                    },
                    {
                        where: { orderId: orderIds },
                        transaction: t
                    }
                );
            }
        }

        await t.commit();
    } catch (error) {
        await t.rollback();
        throw error;
    }

    // Update poultry order calculations
    updatePoultryOrderDeliveredWeight(poultryOrder.poultryOrderCode).catch(err =>
        console.error('Failed to update poultry weight:', err)
    );
    updatePoultryOrderStatus(poultryOrder.poultryOrderCode).catch(err =>
        console.error('Failed to update poultry status:', err)
    );

    res.status(200).json({
        success: true,
        message: 'Delivery route updated successfully'
    });
});

/**
 * Delete a delivery route (unassign all shops)
 */
const deleteDeliveryRoute = catchAsync(async (req, res) => {
    const { id } = req.params;

    const poultryOrder = await PoultryOrder.findByPk(id);
    if (!poultryOrder) {
        throw new ApiError(404, 'Delivery Route (Poultry Order) not found');
    }

    // Get assigned orders
    const assignedOrders = await ShopOrder.findAll({
        where: { poultryOrderCode: poultryOrder.poultryOrderCode }
    });

    // Check if any order has been delivered
    const deliveredOrders = assignedOrders.filter(o => o.status === 'Delivered');
    if (deliveredOrders.length > 0) {
        throw new ApiError(400, 'Cannot delete route with delivered orders');
    }

    const t = await sequelize.transaction();

    try {
        // Unassign all orders
        await ShopOrder.update(
            {
                poultryOrderCode: null,
                assignedVehicleId: null,
                driverId: null,
                status: 'Ordered'
            },
            {
                where: { poultryOrderCode: poultryOrder.poultryOrderCode },
                transaction: t
            }
        );

        await t.commit();
    } catch (error) {
        await t.rollback();
        throw error;
    }

    // Update poultry order calculations
    updatePoultryOrderDeliveredWeight(poultryOrder.poultryOrderCode).catch(err =>
        console.error('Failed to update poultry weight:', err)
    );
    updatePoultryOrderStatus(poultryOrder.poultryOrderCode).catch(err =>
        console.error('Failed to update poultry status:', err)
    );

    res.status(200).json({
        success: true,
        message: 'Delivery route deleted successfully (all shops unassigned)'
    });
});

/**
 * Get deliveries grouped by vehicle (for Delivery Management Page)
 * Returns vehicles with their assigned shop orders, including delivery status
 */
const getDeliveriesByVehicle = catchAsync(async (req, res) => {
    // Get all vehicles that have assigned shop orders (Out For Delivery or Delivered)
    const vehicles = await Vehicle.findAll({
        include: [{
            model: ShopOrder,
            as: 'orders',
            where: {
                assignedVehicleId: { [Op.ne]: null },
                status: { [Op.in]: ['Out For Delivery', 'Delivered', 'Ordered'] },
                poultryOrderCode: { [Op.ne]: null }
            },
            required: true,
            include: [
                {
                    model: Delivery,
                    as: 'delivery',
                    required: false
                },
                {
                    model: Shop,
                    as: 'shop',
                    required: false,
                    attributes: ['id', 'name', 'location']
                }
            ]
        }],
        order: [['registrationNumber', 'ASC']]
    });

    const result = vehicles.map(vehicle => {
        const v = vehicle.toJSON();
        const orders = v.orders || [];

        const deliveredCount = orders.filter(o => o.status === 'Delivered').length;
        const outForDeliveryCount = orders.filter(o => o.status === 'Out For Delivery').length;
        const orderedCount = orders.filter(o => o.status === 'Ordered').length;

        return {
            vehicleId: v.id,
            registrationNumber: v.registrationNumber,
            vehicleType: v.vehicleType,
            make: v.make,
            model: v.model,
            totalShops: orders.length,
            deliveredCount,
            outForDeliveryCount,
            orderedCount,
            progress: orders.length > 0 ? Math.round((deliveredCount / orders.length) * 100) : 0,
            shops: orders.map(o => ({
                orderId: o.orderId,
                orderCode: o.orderCode,
                shopName: o.shopName,
                shopCode: o.shopCode,
                shopId: o.shopId,
                status: o.status,
                scheduledDeliveryDate: o.scheduledDeliveryDate,
                deliveredAt: o.deliveredAt,
                amount: o.amount,
                poultryOrderCode: o.poultryOrderCode,
                driverId: o.driverId,
                delivery: o.delivery || null,
                shop: o.shop || null
            }))
        };
    });

    res.status(200).json({
        success: true,
        count: result.length,
        data: result
    });
});

module.exports = {
    getAllDeliveryRoutes,
    getAvailableOrders,
    getDeliveryRouteById,
    assignOrdersToRoute,
    updateDeliveryRoute,
    deleteDeliveryRoute,
    removeOrderFromRoute,
    getDeliveriesByVehicle,
};
