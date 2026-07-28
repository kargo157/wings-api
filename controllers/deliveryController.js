const { Delivery, ShopOrder, PoultryOrder, Vehicle, User, DeliveryExpense, Collection, ShopOrderPoultryOrder, sequelize } = require('../models');
const catchAsync = require('../utils/catchAsync');
const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');
const { updatePoultryOrderDeliveredWeight, updatePoultryOrderStatus } = require('../utils/poultryCalculations');
const { Op } = require('sequelize');

const { updateOrderAmount } = require('../utils/priceCalculations');
const { codesForOrder } = require('../utils/poultryOrderLinks');

/**
 * Refreshes delivered weight + status for every poultry order supplying a shop
 * order. A delivery can span several hen types, each from a different purchase,
 * so all of them are recalculated — each claims only its own hen type's weight.
 */
const refreshPoultryOrdersForShopOrder = async (shopOrderId, fallbackCode = null) => {
    if (!shopOrderId && !fallbackCode) return;

    let codes = [];
    if (shopOrderId) {
        const links = await ShopOrderPoultryOrder.findAll({
            where: { shopOrderId },
            attributes: ['poultryOrderCode'],
        });
        codes = links.map((l) => l.poultryOrderCode);
    }
    if (codes.length === 0 && fallbackCode) codes = [fallbackCode];

    [...new Set(codes.filter(Boolean))].forEach((code) => {
        updatePoultryOrderDeliveredWeight(code).catch((err) =>
            logger.error(`Failed to update poultry weight for ${code}:`, err));
        updatePoultryOrderStatus(code).catch((err) =>
            logger.error(`Failed to update poultry status for ${code}:`, err));
    });
};

const collectionIncludes = [
    {
        model: User,
        as: 'collectedBy',
        required: false,
        attributes: ['id', 'firstName', 'lastName'],
    },
    {
        model: Vehicle,
        as: 'vehicle',
        required: false,
        attributes: ['id', 'registrationNumber'],
    },
    {
        model: User,
        as: 'driver',
        required: false,
        attributes: ['id', 'firstName', 'lastName'],
    },
];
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
            attributes: ['orderId', 'orderCode', 'shopName', 'shopCode', 'orderDate'],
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

        // A delivery can only happen for birds that were actually purchased:
        // the order must be linked to a poultry order that has been loaded.
        const order = await ShopOrder.findOne({
            where: { orderId },
            include: [{ model: ShopOrderPoultryOrder, as: 'poultryOrderLinks', required: false }],
            transaction: t,
        });
        if (!order) {
            throw new ApiError(404, 'Shop order not found');
        }

        // A shop order may draw from several poultry orders — one per hen type.
        // Every one of them must exist and have had its birds loaded.
        const linkedCodes = codesForOrder(order.get({ plain: true }));
        if (linkedCodes.length === 0) {
            throw new ApiError(400, 'Cannot record delivery: no poultry order is assigned to this order. Assign birds from a farm purchase first.');
        }

        const parentPoultryOrders = await PoultryOrder.findAll({
            where: { poultryOrderCode: linkedCodes },
            transaction: t,
        });

        const foundCodes = new Set(parentPoultryOrders.map((po) => po.poultryOrderCode));
        const missing = linkedCodes.filter((c) => !foundCodes.has(c));
        if (missing.length > 0) {
            throw new ApiError(400, `Cannot record delivery: poultry order ${missing.join(', ')} does not exist`);
        }

        const notLoaded = parentPoultryOrders.filter((po) => po.status === 'Pending');
        if (notLoaded.length > 0) {
            throw new ApiError(
                400,
                `Cannot record delivery: birds for ${notLoaded.map((po) => po.poultryOrderCode).join(', ')} have not been loaded yet`,
            );
        }

        // Check if a delivery already exists for this order
        let delivery = await Delivery.findOne({ where: { orderId: orderId }, transaction: t });

        if (delivery) {
            // Update existing if found (idempotent create)
            await delivery.update({
                ...deliveryData,
                orderId: orderId
            }, { transaction: t });
        } else {
            // Create new
            delivery = await Delivery.create({
                ...deliveryData,
                orderId: orderId
            }, { transaction: t });
        }

        // Update ShopOrder status and deliveredAt
        await ShopOrder.update({
            status: 'Delivered',
            deliveredAt: delivery.deliveryDate || new Date()
        }, {
            where: { orderId: orderId },
            transaction: t
        });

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

        if (completeDelivery.order) {
            refreshPoultryOrdersForShopOrder(
                completeDelivery.order.orderId,
                completeDelivery.order.poultryOrderCode,
            ).catch(err => logger.error('Failed to refresh poultry orders:', err));
            // Also update amount
            updateOrderAmount(completeDelivery.order.orderId).catch(err =>
                logger.error('Failed to update order amount:', err)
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

    // Extract only the fields that belong to the Delivery model
    // (strip orderId so it cannot be accidentally changed)
    const {
        orderId: _ignoredOrderId,
        henDeliveries,
        deliveryDate,
        status,
    } = req.body;

    await delivery.update({
        ...(henDeliveries !== undefined && { henDeliveries }),
        ...(deliveryDate !== undefined && { deliveryDate }),
        ...(status !== undefined && { status }),
    });

    // Always sync ShopOrder status to reflect the delivery status
    const shopOrderStatus =
        status === 'Delivered' ? 'Delivered' :
            status === 'Out For Delivery' ? 'Out For Delivery' :
                status === 'Cancelled' ? 'Ordered' :
                    'Ordered'; // fallback for 'Ordered' or unknown values

    await ShopOrder.update({
        status: shopOrderStatus,
        deliveredAt: status === 'Delivered' ? (deliveryDate || new Date()) : null,
    }, {
        where: { orderId: delivery.orderId },
    });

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

    if (updatedDelivery.order) {
        refreshPoultryOrdersForShopOrder(
            updatedDelivery.order.orderId,
            updatedDelivery.order.poultryOrderCode,
        ).catch(err => logger.error('Failed to refresh poultry orders:', err));
        updateOrderAmount(updatedDelivery.order.orderId).catch(err =>
            logger.error('Failed to update order amount:', err)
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

        // Payments were collected against this delivered order — deleting the
        // delivery would leave collections on an undelivered order.
        if (order) {
            const activeCollections = await Collection.count({
                where: { orderId: order.orderId, status: { [Op.ne]: 'Cancelled' } },
            });
            if (activeCollections > 0) {
                throw new ApiError(
                    400,
                    `Cannot delete delivery: ${activeCollections} payment(s) recorded against ${order.orderCode}. Cancel them first.`
                );
            }
        }

        if (order) {
            await order.update({
                status: order.poultryOrderCode ? 'Out For Delivery' : 'Ordered',
                deliveredAt: null
            }, { transaction: t });
        }


        await delivery.destroy({ transaction: t });

        await t.commit();


        if (order || poultryCode) {
            refreshPoultryOrdersForShopOrder(order ? order.orderId : null, poultryCode)
                .catch(err => logger.error('Failed to refresh poultry orders:', err));
        }


        if (order) {
            updateOrderAmount(order.orderId).catch(err =>
                logger.error('Failed to update order amount:', err)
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


/**
 * Get delivery summary grouped by date and vehicle
 */
const getDeliverySummary = catchAsync(async (req, res) => {
    // We fetch all ShopOrders that have an assigned vehicle
    const shopOrders = await ShopOrder.findAll({
        where: {
            assignedVehicleId: { [Op.not]: null }
        },
        include: [{
            model: Vehicle,
            as: 'vehicle',
            attributes: ['id', 'registrationNumber', 'vehicleType']
        }, {
            model: Delivery,
            as: 'delivery',
            attributes: ['id', 'deliveryDate', 'henDeliveries']
        }, {
            model: User,
            as: 'driver',
            attributes: ['id', 'firstName', 'lastName']
        }, {
            // Every purchase supplying the order, so a trip's sinkage covers all
            // the hen types it carried rather than only the primary link
            model: ShopOrderPoultryOrder,
            as: 'poultryOrderLinks',
            attributes: ['poultryOrderCode', 'isPrimary'],
        }],
        order: [['orderDate', 'ASC']]
    });

    const groupedByDate = {};

    shopOrders.forEach(order => {
        if (!order.orderDate) return;

        // Anchor to the shop order's own orderDate so orders always appear under the date they were placed
        const dateKey = new Date(order.orderDate).toISOString().slice(0, 10);

        if (!groupedByDate[dateKey]) {
            groupedByDate[dateKey] = {
                date: dateKey,
                vehicles: {}
            };
        }

        const vId = order.assignedVehicleId;
        const poCode = order.poultryOrderCode || 'direct';
        const tripKey = `${vId}_${poCode}`;

        if (!groupedByDate[dateKey].vehicles[tripKey]) {
            groupedByDate[dateKey].vehicles[tripKey] = {
                vehicleId: vId,
                registrationNumber: order.vehicle ? order.vehicle.registrationNumber : 'Unknown',
                vehicleType: order.vehicle ? order.vehicle.vehicleType : 'Unknown',
                poultryOrderCode: order.poultryOrderCode || null,
                driverName: order.driver ? `${order.driver.firstName} ${order.driver.lastName}` : (order.driverName || null),
                driverId: order.driverId || null,
                totalAssigned: 0,
                totalDelivered: 0,
                totalBirds: 0,
                totalWeight: 0,
                plannedBirds: 0,
                plannedWeight: 0,
                orders: [],
                _processedOrderIds: new Set(), // Internal use only to prevent duplication
                _poultryOrderCodes: new Set()  // Every purchase this trip drew from
            };
        }

        const vGroup = groupedByDate[dateKey].vehicles[tripKey];

        // NEW: Skip if we already processed this order in this specific trip group
        if (vGroup._processedOrderIds.has(order.orderId)) return;
        vGroup._processedOrderIds.add(order.orderId);

        codesForOrder(order.get({ plain: true })).forEach((c) => vGroup._poultryOrderCodes.add(c));

        vGroup.totalAssigned += 1;

        // Sum up planned birds and weight from orderDetails
        const orderDetails = order.orderDetails || [];
        orderDetails.forEach(item => {
            vGroup.plannedBirds += (item.birdCount || 0);
            vGroup.plannedWeight += (parseFloat(item.weightKg) || 0);
        });

        const isDelivered = order.status === 'Delivered';
        if (isDelivered) {
            vGroup.totalDelivered += 1;

            // Sum up birds and weight from henDeliveries
            const hens = order.delivery?.henDeliveries || [];
            hens.forEach(h => {
                vGroup.totalBirds += (h.quantity || 0);
                vGroup.totalWeight += (parseFloat(h.totalWeightKg) || 0);
            });
        }

        vGroup.orders.push({
            orderId: order.orderId,
            orderCode: order.orderCode,
            shopName: order.shopName,
            shopId: order.shopId || null,
            status: order.status,
            deliveredAt: order.deliveredAt,
            amount: order.amount,
            orderDetails: order.orderDetails || [],
            deliveryDetails: order.delivery || null
        });
    });

    // Attach existing expense for each vehicle group (by poultryOrderCode)
    const allPoultryOrderCodes = new Set();
    Object.values(groupedByDate).forEach(dg => {
        Object.values(dg.vehicles).forEach(v => {
            if (v.poultryOrderCode) allPoultryOrderCodes.add(v.poultryOrderCode);
        });
    });

    const expenses = await DeliveryExpense.findAll({
        where: allPoultryOrderCodes.size > 0
            ? { poultryOrderCode: [...allPoultryOrderCodes] }
            : { id: null },
    });
    const expenseMap = {};
    expenses.forEach(e => { expenseMap[e.poultryOrderCode] = e.toJSON(); });

    // Every purchase referenced by any trip, including secondary links — these
    // carry the loaded vs delivered weights that sinkage is measured from
    const linkedPoultryCodes = new Set(allPoultryOrderCodes);
    Object.values(groupedByDate).forEach(dg => {
        Object.values(dg.vehicles).forEach(v => {
            v._poultryOrderCodes.forEach(c => linkedPoultryCodes.add(c));
        });
    });

    const poultryOrders = await PoultryOrder.findAll({
        where: linkedPoultryCodes.size > 0
            ? { poultryOrderCode: [...linkedPoultryCodes] }
            : { id: null },
        attributes: ['id', 'poultryOrderCode', 'driverId', 'driverName', 'totalWeight', 'deliveredWeight'],
    });
    const poultryOrderIdMap = {};
    const poultryOrderDriverMap = {};
    const poultryWeightMap = {};
    poultryOrders.forEach(po => {
        poultryOrderIdMap[po.poultryOrderCode] = po.id;
        poultryOrderDriverMap[po.poultryOrderCode] = {
            id: po.driverId,
            name: po.driverName
        };
        poultryWeightMap[po.poultryOrderCode] = {
            loaded: parseFloat(po.totalWeight) || 0,
            delivered: parseFloat(po.deliveredWeight) || 0,
        };
    });

    // Fetch collection totals per order for each vehicle (to compute driver settlement)
    // Collect all orderIds across all vehicle groups
    const allOrderIds = new Set();
    Object.values(groupedByDate).forEach(dg => {
        Object.values(dg.vehicles).forEach(v => {
            v.orders.forEach(o => { if (o.orderId) allOrderIds.add(o.orderId); });
        });
    });

    // Sum amountCollected grouped by orderId
    const collectionOrderTotals = {};
    if (allOrderIds.size > 0) {
        const collections = await Collection.findAll({
            attributes: [
                'orderId',
                [sequelize.fn('SUM', sequelize.col('amountCollected')), 'totalCollected']
            ],
            where: { orderId: [...allOrderIds], status: { [Op.ne]: 'Cancelled' } },
            group: ['orderId'],
            raw: true,
        });
        collections.forEach(c => {
            collectionOrderTotals[c.orderId] = parseFloat(c.totalCollected || 0);
        });
    }

    // Fetch actual collection records to allow editing from the UI. Scoped to
    // source: 'Vehicle' — the Delivery page's payment dialog always represents
    // the driver's own handover (it hardcodes "Via Driver" + the order's driver
    // regardless of which record loads), so pairing it with a Shop-direct
    // collection here would show one driver's name next to another person's
    // amount. Office's own Shop-direct collections are edited from the
    // Collections page instead, which lists every record for the order.
    const collectionRecordsMap = {};
    if (allOrderIds.size > 0) {
        const collections = await Collection.findAll({
            where: { orderId: [...allOrderIds], status: { [Op.ne]: 'Cancelled' }, source: 'Vehicle' },
            include: collectionIncludes,
            order: [['collectedAt', 'DESC']],
        });
        collections.forEach(c => {
            if (!collectionRecordsMap[c.orderId]) {
                collectionRecordsMap[c.orderId] = c.toJSON();
            }
        });
    }

    // Build totalCollectedFromShops for each vehicle group based on associated orderIds
    Object.values(groupedByDate).forEach(dg => {
        Object.values(dg.vehicles).forEach(v => {
            v.totalCollectedFromShops = v.orders.reduce(
                (sum, o) => sum + (collectionOrderTotals[o.orderId] || 0), 0
            );
            // Attach individual collection data to each order
            v.orders = v.orders.map(o => ({
                ...o,
                totalCollected: collectionOrderTotals[o.orderId] || 0,
                collectionRecord: collectionRecordsMap[o.orderId] || null
            }));
        });
    });

    // Convert map to array and calculate percentages + net handover
    const result = Object.values(groupedByDate).map(dateGroup => ({
        date: dateGroup.date,
        vehicles: Object.values(dateGroup.vehicles).map(v => {
            const expense = v.poultryOrderCode ? (expenseMap[v.poultryOrderCode] || null) : null;
            const totalExpenses = expense ? parseFloat(expense.totalExpense || 0) : 0;
            const totalCollected = v.totalCollectedFromShops || 0;

            // Get driver from trip if missing from v group
            const tripDriver = v.poultryOrderCode ? poultryOrderDriverMap[v.poultryOrderCode] : null;
            const finalDriverName = v.driverName || tripDriver?.name || null;
            const finalDriverId = v.driverId || tripDriver?.id || null;

            // Sinkage is weight lost in transit, measured against the purchases
            // this trip carried: what was loaded at the farm minus what the shops
            // actually received. Summed across every linked purchase so a trip
            // carrying several hen types reports one honest figure.
            const tripCodes = [...v._poultryOrderCodes];
            const loadedWeightKg = tripCodes.reduce((sum, c) => sum + (poultryWeightMap[c]?.loaded || 0), 0);
            const deliveredWeightKg = tripCodes.reduce((sum, c) => sum + (poultryWeightMap[c]?.delivered || 0), 0);
            const sinkageWeightKg = Math.max(0, loadedWeightKg - deliveredWeightKg);

            // Cleanup internal trackers
            delete v._processedOrderIds;
            delete v._poultryOrderCodes;

            return {
                ...v,
                driverName: finalDriverName,
                driverId: finalDriverId,
                poultryOrderId: v.poultryOrderCode ? (poultryOrderIdMap[v.poultryOrderCode] || null) : null,
                poultryOrderCodes: tripCodes,
                expense,
                totalCollectedFromShops: totalCollected,
                totalExpenses,
                netHandover: Math.max(0, totalCollected - totalExpenses),
                loadedWeightKg: Number(loadedWeightKg.toFixed(2)),
                deliveredWeightKg: Number(deliveredWeightKg.toFixed(2)),
                sinkageWeightKg: Number(sinkageWeightKg.toFixed(2)),
                sinkagePercent: loadedWeightKg > 0
                    ? Number(((sinkageWeightKg / loadedWeightKg) * 100).toFixed(2))
                    : 0,
                progress: v.totalAssigned > 0 ? Math.round((v.totalDelivered / v.totalAssigned) * 100) : 0
            };
        })
    }));

    // Sort by date descending
    result.sort((a, b) => new Date(b.date) - new Date(a.date));

    res.status(200).json({
        success: true,
        data: result
    });
});

module.exports = {
    getDeliverySummary,
    getAllDeliveries,
    getDeliveryById,
    createDelivery,
    updateDelivery,
    deleteDelivery,
};
