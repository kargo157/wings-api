const { Op } = require('sequelize');
const { PoultryOrder, PoultryFarm, Vehicle, HenType, DeliveryExpense, ShopOrder, ShopOrderPoultryOrder, sequelize } = require('../models');
const { revenueByPoultryOrderCode } = require('../utils/priceCalculations');
const catchAsync = require('../utils/catchAsync');
const ApiError = require('../utils/ApiError');
const { buildDateRange, buildPagination, sumOrderDetailsBirds } = require('../utils/queryHelpers');
const { buildFuelContext, deliveryDistanceKm, orderFuelFields, EMPTY_FUEL_CONTEXT } = require('../utils/fuelEstimate');
const { buildTripCostContext } = require('../utils/tripCostAllocation');

/** Load all vehicles' diesel history and precompute per-vehicle + fleet ₹/km rates. */
const loadFuelContext = async () => {
    const vehicles = (await Vehicle.findAll({ attributes: ['id', 'diesel'] })).map((v) => v.get({ plain: true }));
    return buildFuelContext(vehicles);
};

/**
 * Helper to transform DB poultry order object to API response format.
 *
 * billingAmount is the farm's bill: totalWeight × billingPrice — computed
 * the same manner as tentativeAmount, never from shop sales. totalRevenue
 * carries the realized shop sales for this order. Gross difference =
 * totalRevenue − billingAmount; while the billing rate isn't available
 * yet, the tentative amount stands in as the cost basis.
 */
const transformPoultryOrderResponse = (order, actualSales = 0, fuelCtx = EMPTY_FUEL_CONTEXT, tripCost = null) => {
    const plainOrder = order.get({ plain: true });

    // A trip's cost is shared by every purchase that rode on it, so this order
    // carries its allocated share — not the whole bill that happens to be filed
    // against its code, and not zero because the bill was filed against a
    // sibling. Falls back to the raw record when no allocation was resolved.
    const totalExpense = tripCost
        ? tripCost.allocatedExpense
        : (plainOrder.expense ? parseFloat(plainOrder.expense.totalExpense) || 0 : 0);
    const totalRevenue = Number((parseFloat(actualSales) || 0).toFixed(2));

    const costBasis = plainOrder.billingAmount !== null && plainOrder.billingAmount !== undefined
        ? parseFloat(plainOrder.billingAmount)
        : parseFloat(plainOrder.tentativeAmount) || 0;

    const difference = totalRevenue > 0 ? Number((totalRevenue - costBasis).toFixed(2)) : null;

    // Advisory fuel estimate — distance × vehicle ₹/km. Not in netMargin.
    // Distance is allocated the same way expense is: every purchase rode the
    // same truck on the same journey, so its km driven is its proportional
    // share of the trip, same basis as the diesel burned getting it there.
    // Fuel cost then falls out of the already-allocated distance, with no
    // separate multiply needed.
    const rawDeliveryDistanceKm = deliveryDistanceKm(plainOrder.expense);
    const tripDistanceKmFull = tripCost ? tripCost.tripDistanceKm : rawDeliveryDistanceKm;
    const allocatedDistanceKm = tripCost ? tripCost.allocatedDistanceKm : rawDeliveryDistanceKm;
    const fuel = orderFuelFields(allocatedDistanceKm, plainOrder.vehicleId, fuelCtx);

    return {
        id: plainOrder.id,
        poultryOrderCode: plainOrder.poultryOrderCode,
        date: plainOrder.date,
        poultryFarmId: plainOrder.poultryFarmId,
        poultryFarmName: plainOrder.poultryFarmName,
        vehicleId: plainOrder.vehicleId,
        registrationNumber: plainOrder.registrationNumber,
        driverId: plainOrder.driverId,
        driverName: plainOrder.driverName,
        henTypeId: plainOrder.henTypeId,
        henTypeName: plainOrder.henTypeName,
        birds: plainOrder.birds,
        totalWeight: plainOrder.totalWeight,
        deliveredWeight: plainOrder.deliveredWeight,
        averageBirdWeight: plainOrder.averageBirdWeight,
        tentativePrice: plainOrder.tentativePrice,
        tentativeAmount: plainOrder.tentativeAmount,
        sinkagePercent: plainOrder.sinkagePercent,
        sinkageAmount: plainOrder.sinkageAmount,
        billingPrice: plainOrder.billingPrice,
        billingAmount: plainOrder.billingAmount,
        totalRevenue,
        difference,
        status: plainOrder.status,
        totalExpense,
        netMargin: Number(((difference || 0) - totalExpense).toFixed(2)),
        distanceKm: fuel.distanceKm,
        fuelCostPerKm: fuel.fuelCostPerKm,
        estimatedFuelCost: fuel.estimatedFuelCost,
        fuelRateSource: fuel.fuelRateSource,
        // How the trip's cost was shared — surfaced so a changed figure can be
        // traced back to the journey and the purchases that shared it.
        isSharedTrip: tripCost ? tripCost.isSharedTrip : false,
        tripPoultryOrderCodes: tripCost ? tripCost.tripPoultryOrderCodes : [plainOrder.poultryOrderCode],
        tripExpenseTotal: tripCost ? tripCost.tripExpenseTotal : totalExpense,
        tripDistanceKm: Number((tripDistanceKmFull || 0).toFixed(2)),
        expenseShareRatio: tripCost ? tripCost.expenseShareRatio : 1,
        expenseShareBasis: tripCost ? tripCost.expenseShareBasis : 'loadedWeight',
        expense: plainOrder.expense,
        createdAt: plainOrder.createdAt,
        updatedAt: plainOrder.updatedAt,

    };
};

/**
 * Generate poultryOrderCode: {poultryCode}-{DDMMYY}-{orderCount}
 */
const generatePoultryOrderCode = async (poultryFarm, date) => {
    const orderDate = new Date(date);
    const day = String(orderDate.getDate()).padStart(2, '0');
    const month = String(orderDate.getMonth() + 1).padStart(2, '0');
    const year = String(orderDate.getFullYear()).slice(-2);
    const dateStr = `${day}${month}${year}`;

    // Get count of orders for this farm on this date
    const startOfDay = new Date(orderDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(orderDate);
    endOfDay.setHours(23, 59, 59, 999);

    const orderCount = await PoultryOrder.count({
        where: {
            poultryFarmId: poultryFarm.id,
            date: {
                [sequelize.Sequelize.Op.between]: [startOfDay, endOfDay],
            },
        },
    });

    return `${poultryFarm.code}-${dateStr}-${orderCount + 1}`;
};

/**
 * Create a new poultry order
 */
const createPoultryOrder = catchAsync(async (req, res) => {
    const { poultryFarmId, vehicleId, driverId, henTypeId, date, ...orderBody } = req.body;

    // Validate required fields
    if (!poultryFarmId) {
        throw new ApiError(400, 'poultryFarmId is required');
    }
    if (!vehicleId) {
        throw new ApiError(400, 'vehicleId is required');
    }
    if (!driverId) {
        throw new ApiError(400, 'driverId is required');
    }

    const t = await sequelize.transaction();

    try {
        // Fetch the poultry farm
        const poultryFarm = await PoultryFarm.findByPk(poultryFarmId);
        if (!poultryFarm) {
            throw new ApiError(404, 'Poultry farm not found');
        }

        // Fetch the vehicle if vehicleId is provided
        let vehicle = null;
        if (vehicleId) {
            vehicle = await Vehicle.findByPk(vehicleId);
            if (!vehicle) {
                throw new ApiError(404, 'Vehicle not found');
            }
        }

        // Fetch the driver if driverId is provided
        let driver = null;
        if (driverId) {
            const { User } = require('../models');
            driver = await User.findByPk(driverId);
            if (!driver) {
                throw new ApiError(404, 'Driver not found');
            }
        }

        // Fetch the hen type if henTypeId is provided
        let henType = null;
        if (henTypeId) {
            henType = await HenType.findByPk(henTypeId);
            if (!henType) {
                throw new ApiError(404, 'Hen type not found');
            }
        }

        // Generate poultryOrderCode
        const orderDate = date || new Date();
        const poultryOrderCode = await generatePoultryOrderCode(poultryFarm, orderDate);

        // Create the poultry order
        const order = await PoultryOrder.create(
            {
                ...orderBody,
                poultryFarmId,
                poultryFarmName: poultryFarm.name,
                vehicleId: vehicleId || null,
                registrationNumber: vehicle ? vehicle.registrationNumber : null,
                driverId: driverId || null,
                driverName: driver ? `${driver.firstName} ${driver.lastName}` : null,
                henTypeId: henTypeId || null,
                henTypeName: henType ? henType.name : null,
                date: orderDate,
                poultryOrderCode,
            },
            { transaction: t }
        );

        await t.commit();

        const completeOrder = await PoultryOrder.findByPk(order.id, {
            include: [{ model: DeliveryExpense, as: 'expense' }],
        });
        const fuelCtx = await loadFuelContext();

        res.status(201).json({
            success: true,
            data: transformPoultryOrderResponse(completeOrder, 0, fuelCtx),
        });
    } catch (error) {
        await t.rollback();
        throw error;
    }
});

/**
 * Get all poultry orders with eager loading
 */
const getAllPoultryOrders = catchAsync(async (req, res) => {
    const { startDate, endDate, page, limit } = req.query;

    const where = {};
    const dateRange = buildDateRange(startDate, endDate);
    if (dateRange) where.date = dateRange;

    const pagination = buildPagination(page, limit);

    const orders = await PoultryOrder.findAll({
        where,
        include: [{
            model: DeliveryExpense,
            as: 'expense',
        }],
        order: [['date', 'DESC']],
        ...(pagination ? { limit: pagination.limit, offset: pagination.offset } : {}),
    });

    // Revenue comes from the per-link attribution: a shop order drawing from
    // several purchases splits its bill across them, so no purchase may claim
    // the whole amount.
    const salesMap = await revenueByPoultryOrderCode(orders.map((o) => o.poultryOrderCode));

    // Costs are shared the same way revenue is: one journey, one bill, split
    // across the purchases that rode on it.
    const tripCosts = await buildTripCostContext(orders.map((o) => o.poultryOrderCode));

    const fuelCtx = await loadFuelContext();
    const transformedOrders = orders.map((order) =>
        transformPoultryOrderResponse(
            order,
            salesMap[order.poultryOrderCode] || 0,
            fuelCtx,
            tripCosts.get(order.poultryOrderCode) || null,
        ));

    if (pagination) {
        const total = await PoultryOrder.count({ where });
        return res.status(200).json({
            success: true,
            count: transformedOrders.length,
            total,
            page: pagination.page,
            totalPages: Math.ceil(total / pagination.limit),
            data: transformedOrders,
        });
    }

    res.status(200).json({
        success: true,
        count: transformedOrders.length,
        data: transformedOrders,
    });
});

/**
 * GET /api/poultry-orders/reconciliation?startDate=&endDate=
 * Bird-count reconciliation: birds loaded on each poultry order vs birds
 * accounted for by linked shop orders (matched on poultryOrderCode).
 */
const getReconciliation = catchAsync(async (req, res) => {
    const { startDate, endDate } = req.query;
    const { ShopOrder } = require('../models');

    const where = {};
    const dateRange = buildDateRange(startDate, endDate);
    if (dateRange) where.date = dateRange;

    const orders = await PoultryOrder.findAll({
        where,
        order: [['date', 'DESC']],
    });

    const codes = orders.map((o) => o.poultryOrderCode).filter(Boolean);

    // Birds live inside the orderDetails JSON (the birdCount column is never
    // populated by the order flow), so aggregate in JS rather than SUM() it.
    const shopOrderRows = codes.length > 0 ? await ShopOrder.findAll({
        where: {
            poultryOrderCode: codes,
            status: { [Op.ne]: 'Cancelled' },
        },
        attributes: ['poultryOrderCode', 'amount', 'orderDetails'],
        raw: true,
    }) : [];

    const soldMap = {};
    shopOrderRows.forEach((r) => {
        const entry = soldMap[r.poultryOrderCode] ||= { shopOrderCount: 0, birdsSold: 0, salesAmount: 0 };
        entry.shopOrderCount += 1;
        entry.birdsSold += sumOrderDetailsBirds(r.orderDetails);
        entry.salesAmount += parseFloat(r.amount) || 0;
    });

    const rows = orders.map((order) => {
        const o = order.get({ plain: true });
        const sold = soldMap[o.poultryOrderCode] || { shopOrderCount: 0, birdsSold: 0, salesAmount: 0 };
        const birdsLoaded = o.birds || 0;
        return {
            poultryOrderId: o.id,
            poultryOrderCode: o.poultryOrderCode,
            date: o.date,
            poultryFarmName: o.poultryFarmName,
            registrationNumber: o.registrationNumber,
            driverName: o.driverName,
            henTypeName: o.henTypeName,
            birdsLoaded,
            birdsSold: sold.birdsSold,
            birdsUnaccounted: birdsLoaded - sold.birdsSold,
            shopOrderCount: sold.shopOrderCount,
            totalWeight: parseFloat(o.totalWeight) || 0,
            deliveredWeight: parseFloat(o.deliveredWeight) || 0,
            sinkagePercent: o.sinkagePercent !== null && o.sinkagePercent !== undefined ? parseFloat(o.sinkagePercent) : null,
            salesAmount: sold.salesAmount,
            status: o.status,
        };
    });

    const totals = rows.reduce((acc, r) => {
        acc.birdsLoaded += r.birdsLoaded;
        acc.birdsSold += r.birdsSold;
        acc.birdsUnaccounted += r.birdsUnaccounted;
        return acc;
    }, { birdsLoaded: 0, birdsSold: 0, birdsUnaccounted: 0 });

    res.status(200).json({
        success: true,
        count: rows.length,
        totals,
        data: rows,
    });
});

/**
 * Get poultry order by ID with related data
 */
const getPoultryOrderById = catchAsync(async (req, res) => {
    const order = await PoultryOrder.findByPk(req.params.id, {
        include: [{
            model: DeliveryExpense,
            as: 'expense',
        }]
    });

    if (!order) {
        throw new ApiError(404, 'Poultry order not found');
    }

    const revenue = await revenueByPoultryOrderCode([order.poultryOrderCode]);
    const actualSales = revenue[order.poultryOrderCode] || 0;
    const fuelCtx = await loadFuelContext();
    const tripCosts = await buildTripCostContext([order.poultryOrderCode]);
    const transformed = transformPoultryOrderResponse(
        order,
        actualSales,
        fuelCtx,
        tripCosts.get(order.poultryOrderCode) || null,
    );

    res.status(200).json({
        success: true,
        data: transformed,
    });
});

/**
 * Update poultry order
 */
const updatePoultryOrder = catchAsync(async (req, res) => {
    const t = await sequelize.transaction();

    try {
        const order = await PoultryOrder.findByPk(req.params.id);

        if (!order) {
            throw new ApiError(404, 'Poultry order not found');
        }

        // If poultryFarmId is being updated, fetch the new farm name
        if (req.body.poultryFarmId && req.body.poultryFarmId !== order.poultryFarmId) {
            const newPoultryFarm = await PoultryFarm.findByPk(req.body.poultryFarmId);
            if (!newPoultryFarm) {
                throw new ApiError(404, 'New poultry farm not found');
            }
            req.body.poultryFarmName = newPoultryFarm.name;
        }

        // If vehicleId is being updated, fetch the new vehicle registration number
        if (req.body.vehicleId && req.body.vehicleId !== order.vehicleId) {
            const newVehicle = await Vehicle.findByPk(req.body.vehicleId);
            if (!newVehicle) {
                throw new ApiError(404, 'New vehicle not found');
            }
            req.body.registrationNumber = newVehicle.registrationNumber;
        }

        // If driverId is being updated, fetch the new driver name
        if (req.body.driverId && req.body.driverId !== order.driverId) {
            const { User } = require('../models');
            const newDriver = await User.findByPk(req.body.driverId);
            if (!newDriver) {
                throw new ApiError(404, 'New driver not found');
            }
            req.body.driverName = `${newDriver.firstName} ${newDriver.lastName}`;
        }

        // If henTypeId is being updated, fetch the new hen type name
        if (req.body.henTypeId !== undefined && req.body.henTypeId !== order.henTypeId) {
            if (req.body.henTypeId) {
                const newHenType = await HenType.findByPk(req.body.henTypeId);
                if (!newHenType) {
                    throw new ApiError(404, 'Hen type not found');
                }
                req.body.henTypeName = newHenType.name;
            } else {
                req.body.henTypeName = null;
            }
        }

        await order.update(req.body, { transaction: t });

        await t.commit();

        const updatedOrder = await PoultryOrder.findByPk(req.params.id, {
            include: [{ model: DeliveryExpense, as: 'expense' }],
        });

        // If billingPrice or tentativePrice changes, re-calculate amounts for related orders
        if (req.body.billingPrice !== undefined || req.body.tentativePrice !== undefined) {
            const { ShopOrder } = require('../models');
            const { updateOrderAmount } = require('../utils/priceCalculations');

            const orders = await ShopOrder.findAll({ where: { poultryOrderCode: updatedOrder.poultryOrderCode } });
            for (const o of orders) {
                await updateOrderAmount(o.orderId).catch(err => console.error('Error auto-syncing amount for poultry order:', err));
            }
        }

        const fuelCtx = await loadFuelContext();
        res.status(200).json({
            success: true,
            data: transformPoultryOrderResponse(updatedOrder, 0, fuelCtx),
        });
    } catch (error) {
        await t.rollback();
        throw error;
    }
});

/**
 * Delete poultry order
 */
const deletePoultryOrder = catchAsync(async (req, res) => {
    const order = await PoultryOrder.findByPk(req.params.id);

    if (!order) {
        throw new ApiError(404, 'Poultry order not found');
    }

    // Deleting a purchase that shop orders were loaded from would orphan them.
    // Counts links as well as the legacy scalar column, so a purchase that only
    // ever appears as a secondary link is still protected.
    const links = await ShopOrderPoultryOrder.findAll({
        where: { poultryOrderCode: order.poultryOrderCode },
        attributes: ['shopOrderId'],
    });
    const linkedIds = new Set(links.map((l) => l.shopOrderId));

    const scalarOrders = await ShopOrder.findAll({
        where: { poultryOrderCode: order.poultryOrderCode },
        attributes: ['orderId'],
    });
    scalarOrders.forEach((o) => linkedIds.add(o.orderId));

    const linkedOrders = linkedIds.size;
    if (linkedOrders > 0) {
        throw new ApiError(
            400,
            `Cannot delete: ${linkedOrders} shop order(s) are linked to ${order.poultryOrderCode}. Remove or reassign them first.`
        );
    }

    await order.destroy();

    res.status(200).json({
        success: true,
        message: 'Poultry order deleted successfully',
    });
});

module.exports = {
    createPoultryOrder,
    getAllPoultryOrders,
    getPoultryOrderById,
    updatePoultryOrder,
    deletePoultryOrder,
    getReconciliation,
};
