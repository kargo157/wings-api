const { Collection, ShopOrder, Shop, Vehicle, User, Delivery, DriverSettlement, sequelize } = require('../models');
const catchAsync = require('../utils/catchAsync');
const ApiError = require('../utils/ApiError');
const { Op } = require('sequelize');
const { buildDateRange, toLocalDateString } = require('../utils/queryHelpers');

// Standard includes for collection queries
const collectionIncludes = [
    {
        model: Shop,
        as: 'shop',
        required: false,
        attributes: ['id', 'code', 'name', 'owner'],
    },
    {
        model: User,
        as: 'collectedBy',
        required: false,
        attributes: ['id', 'firstName', 'lastName', 'phone', 'role'],
    },
    {
        model: Vehicle,
        as: 'vehicle',
        required: false,
        attributes: ['id', 'registrationNumber', 'vehicleType'],
    },
    {
        model: User,
        as: 'driver',
        required: false,
        attributes: ['id', 'firstName', 'lastName'],
    },
];

const computeShopSummary = (shop, orders, collections) => {
    const totalAmount = orders.reduce((sum, o) => sum + (parseFloat(o.amount) || 0), 0);
    const totalCollected = collections
        .filter(c => c.status !== 'Cancelled')
        .reduce((sum, c) => sum + (parseFloat(c.amountCollected) || 0), 0);
    const pendingAmount = Math.max(0, totalAmount - totalCollected);

    let collectionStatus;
    if (orders.length === 0) {
        collectionStatus = 'No Orders';
    } else if (totalCollected <= 0) {
        collectionStatus = 'Unpaid';
    } else if (totalCollected >= totalAmount && totalAmount > 0) {
        collectionStatus = 'Paid';
    } else {
        collectionStatus = 'Partial';
    }

    return { totalAmount, totalCollected, pendingAmount, collectionStatus };
};

const getAllCollections = catchAsync(async (req, res) => {
    const shops = await Shop.findAll({
        include: [
            {
                model: Collection,
                as: 'collections',
                required: false,
                include: collectionIncludes,
            },
            {
                model: ShopOrder,
                as: 'orders',
                required: false,
                attributes: ['orderId', 'orderCode', 'poultryOrderCode', 'amount', 'status', 'orderDate', 'deliveredAt', 'assignedVehicleId', 'driverId'],
                include: [
                    { model: Delivery, as: 'delivery', required: false, attributes: ['id', 'status', 'deliveryDate'] },
                    { model: Vehicle, as: 'vehicle', required: false, attributes: ['id', 'registrationNumber', 'vehicleType'] },
                    { model: User, as: 'driver', required: false, attributes: ['id', 'firstName', 'lastName'] },
                ],
            }
        ],
    });

    const result = shops.map(shop => {
        const s = shop.toJSON();
        const collections = s.collections || [];
        const orders = s.orders || [];
        const { totalAmount, totalCollected, pendingAmount, collectionStatus } = computeShopSummary(s, orders, collections);

        return {
            shopId: s.id,
            shopCode: s.code,
            shopName: s.name,
            shop: {
                id: s.id,
                code: s.code,
                name: s.name,
                owner: s.owner,
            },
            totalAmount,
            totalCollected,
            pendingAmount,
            collectionStatus,
            collectionsCount: collections.filter(c => c.status !== 'Cancelled').length,
            collections: collections,
            orders: orders,
        };
    }).filter(r => r.orders.length > 0); // Only include shops that have orders

    const summary = {
        totalShops: result.length,
        totalAmount: result.reduce((s, r) => s + r.totalAmount, 0),
        totalCollected: result.reduce((s, r) => s + r.totalCollected, 0),
        totalPending: result.reduce((s, r) => s + r.pendingAmount, 0),
        paidCount: result.filter(r => r.collectionStatus === 'Paid').length,
        partialCount: result.filter(r => r.collectionStatus === 'Partial').length,
        unpaidCount: result.filter(r => r.collectionStatus === 'Unpaid').length,
        pendingCount: 0, // removed pending logic per order since it depends on orders list
    };

    res.status(200).json({ success: true, count: result.length, summary, data: result });
});


const getCollectionsByShop = catchAsync(async (req, res) => {
    // essentially delegating to getAllCollections here, keeping the exact same structure for backwards compatibility
    // if a separate logic was needed, we just return the same result. The UI uses it identically.
    const shops = await Shop.findAll({
        include: [
            {
                model: Collection,
                as: 'collections',
                required: false,
                where: { status: { [Op.ne]: 'Cancelled' } },
                include: collectionIncludes,
            },
            {
                model: ShopOrder,
                as: 'orders',
                required: false,
            }
        ]
    });

    const result = shops.map(shop => {
        const s = shop.toJSON();
        const collections = s.collections || [];
        const orders = s.orders || [];
        const { totalAmount, totalCollected, pendingAmount } = computeShopSummary(s, orders, collections);
        return {
            shopId: s.id,
            shopName: s.name,
            shopCode: s.code,
            shop: { id: s.id, code: s.code, name: s.name },
            totalAmount,
            totalCollected,
            pendingAmount,
            orders: orders.map(o => ({
                orderId: o.orderId,
                orderCode: o.orderCode,
                orderStatus: o.status,
                amount: o.amount
            }))
        };
    }).filter(r => r.orders.length > 0).sort((a, b) => b.pendingAmount - a.pendingAmount);

    res.status(200).json({ success: true, count: result.length, data: result });
});

const getCollectionsByVehicle = catchAsync(async (req, res) => {
    const collections = await Collection.findAll({
        where: { status: { [Op.ne]: 'Cancelled' }, vehicleId: { [Op.ne]: null } },
        include: collectionIncludes,
        order: [['collectedAt', 'DESC']],
    });

    const vehicleMap = {};
    collections.forEach(col => {
        const c = col.toJSON();
        const vId = c.vehicleId;
        if (!vehicleMap[vId]) {
            vehicleMap[vId] = {
                vehicleId: vId,
                registrationNumber: c.vehicle?.registrationNumber,
                vehicleType: c.vehicle?.vehicleType,
                totalCollected: 0,
                collections: [],
            };
        }
        vehicleMap[vId].totalCollected += parseFloat(c.amountCollected) || 0;
        vehicleMap[vId].collections.push(c);
    });

    res.status(200).json({ success: true, count: Object.keys(vehicleMap).length, data: Object.values(vehicleMap) });
});

// Since collections are per shop, getCollectionsByOrder is effectively defunct.
// We'll replace it with a stub to avoid removing endpoints
const getCollectionsByOrder = catchAsync(async (req, res) => {
    res.status(200).json({ success: true, data: {} });
});

const createCollection = catchAsync(async (req, res) => {
    const {
        shopId,
        orderId,
        amountCollected,
        paymentMode = 'Cash',
        source = 'Shop',
        collectedById,
        vehicleId,
        driverId,
        notes,
        billNumber,
        collectedAt,
    } = req.body;

    if (!shopId) throw new ApiError(400, 'shopId is required');
    if (!amountCollected || parseFloat(amountCollected) <= 0) {
        throw new ApiError(400, 'amountCollected must be a positive number');
    }

    const shop = await Shop.findByPk(shopId, {
        include: [{ model: ShopOrder, as: 'orders', required: false }],
    });
    if (!shop) throw new ApiError(404, 'Shop not found');

    // Payment against a specific order must follow the delivery flow:
    // the order has to belong to this shop, be delivered, and the amount
    // cannot exceed what is still owed on it.
    if (orderId) {
        const order = (shop.orders || []).find((o) => o.orderId === orderId);
        if (!order) throw new ApiError(400, 'Order does not belong to this shop');
        if (order.status !== 'Delivered') {
            throw new ApiError(400, `Cannot collect payment: order ${order.orderCode} has not been delivered yet`);
        }
        const alreadyCollected = await Collection.sum('amountCollected', {
            where: { orderId, status: { [Op.ne]: 'Cancelled' } },
        });
        const remaining = parseFloat(order.amount || 0) - (alreadyCollected || 0);
        if (parseFloat(amountCollected) > remaining + 0.01) {
            throw new ApiError(400, `Amount exceeds order balance: ₹${remaining.toFixed(2)} remaining on ${order.orderCode}`);
        }
    }

    if (vehicleId) {
        const vehicle = await Vehicle.findByPk(vehicleId);
        if (!vehicle) throw new ApiError(404, 'Vehicle not found');
    }

    // Single lookup: find the collecting agent (or fall back to any admin/manager/collection agent)
    let agent = collectedById
        ? await User.findByPk(collectedById)
        : await User.findOne({ where: { role: { [Op.in]: ['admin', 'manager', 'collection'] } } });

    if (!agent) throw new ApiError(404, 'No valid collection agent found');
    const activeCollectedById = agent.id;

    if (driverId) {
        const driver = await User.findByPk(driverId);
        if (!driver) throw new ApiError(404, 'Driver not found');
    }

    const isDriverAgent = agent.role?.toLowerCase() === 'driver';

    // cleanSource: Force source to 'Vehicle' if collected by a driver, otherwise use provided source
    const cleanSource = isDriverAgent ? 'Vehicle' : source;
    // Status Logic: Driver collections stay in 'Collected' (To Verify). Office staff are 'Verified'.
    const cleanStatus = isDriverAgent ? 'Collected' : 'Verified';

    // Clean IDs: If office staff (Direct Shop collection), nullify vehicle/driver IDs.
    // If driver, ensure we have the driverId set (either from input or agent ID).
    const isDirect = !isDriverAgent && cleanSource === 'Shop';

    const newCollection = await Collection.create({
        shopId,
        orderId: orderId || null,
        collectedById: activeCollectedById,
        vehicleId: isDirect ? null : (vehicleId || null),
        driverId: isDirect ? null : (driverId || (isDriverAgent ? activeCollectedById : null)),
        amountCollected: parseFloat(amountCollected),
        paymentMode,
        source: cleanSource,
        status: cleanStatus,
        notes: notes || null,
        billNumber: billNumber || null,
        collectedAt: collectedAt ? new Date(collectedAt) : new Date(),
    });

    const fullCollection = await Collection.findByPk(newCollection.id, { include: collectionIncludes });
    const c = fullCollection.toJSON();

    const allCollections = await Collection.findAll({ where: { shopId, status: { [Op.ne]: 'Cancelled' } } });
    const { totalAmount, totalCollected, pendingAmount, collectionStatus } = computeShopSummary(shop.toJSON(), shop.orders, allCollections.map(x => x.toJSON()));

    res.status(201).json({
        success: true,
        message: 'Collection recorded successfully',
        data: {
            collection: c,
            shopSummary: { shopId, totalAmount, totalCollected, pendingAmount, collectionStatus },
        },
    });
});

const updateCollection = catchAsync(async (req, res) => {
    const { id } = req.params;
    const {
        amountCollected,
        paymentMode,
        source,
        status,
        collectedById,
        vehicleId,
        driverId,
        notes,
        billNumber,
        collectedAt,
    } = req.body;

    const collection = await Collection.findByPk(id);
    if (!collection) throw new ApiError(404, 'Collection record not found');

    // A verified record is a reconciled financial fact — its amount, mode,
    // collector etc. cannot change while verified. The one other escape hatch
    // besides cancelling is unverifying: a pure status-only revert to
    // 'Collected', with nothing else in the payload, reopens it for editing
    // through a normal follow-up request rather than smuggling an edit through
    // this one.
    const isPureUnverify = status === 'Collected'
        && amountCollected === undefined
        && paymentMode === undefined
        && source === undefined
        && collectedById === undefined
        && vehicleId === undefined
        && driverId === undefined
        && notes === undefined
        && billNumber === undefined
        && collectedAt === undefined;

    if (collection.status === 'Verified' && status !== 'Cancelled' && !isPureUnverify) {
        throw new ApiError(400, 'A verified collection can only be cancelled or unverified, not edited');
    }

    // Changing the amount must respect what is still owed on the order,
    // exactly as at creation time (excluding this record's own current amount).
    if (amountCollected !== undefined && collection.orderId && status !== 'Cancelled') {
        const order = await ShopOrder.findByPk(collection.orderId);
        if (order) {
            const otherCollected = await Collection.sum('amountCollected', {
                where: {
                    orderId: collection.orderId,
                    status: { [Op.ne]: 'Cancelled' },
                    id: { [Op.ne]: collection.id },
                },
            });
            const remaining = parseFloat(order.amount || 0) - (otherCollected || 0);
            if (parseFloat(amountCollected) > remaining + 0.01) {
                throw new ApiError(400, `Amount exceeds order balance: ₹${remaining.toFixed(2)} remaining on ${order.orderCode}`);
            }
        }
    }

    // Determine agent and role for validation.
    // Only look up the new agent if collectedById is explicitly being changed in this request.
    const isChangingCollector = collectedById !== undefined;
    const activeCollectedById = isChangingCollector ? collectedById : collection.collectedById;
    const agent = activeCollectedById ? await User.findByPk(activeCollectedById) : null;
    const isDriverAgent = agent?.role?.toLowerCase() === 'driver';

    // Normalize source based on the (possibly new) agent role
    const activeSource = source !== undefined ? source : collection.source;
    const cleanSource = isDriverAgent ? 'Vehicle' : activeSource;

    // Status Logic: Only restrict driver-verification when the COLLECTOR is being actively
    // changed to a driver. If office is just setting status (without changing collectedById),
    // allow the status update (e.g. office verifying a driver's collected payment).
    let cleanStatus = status !== undefined ? status : collection.status;
    if (isChangingCollector && isDriverAgent && cleanStatus === 'Verified') {
        cleanStatus = 'Collected'; // Driver cannot self-verify; must be verified by office
    }

    const isDirect = !isDriverAgent && cleanSource === 'Shop';

    await collection.update({
        ...(amountCollected !== undefined && { amountCollected: parseFloat(amountCollected) }),
        ...(paymentMode !== undefined && { paymentMode }),
        source: cleanSource,
        status: cleanStatus,
        collectedById: activeCollectedById,
        vehicleId: isDirect ? null : (vehicleId !== undefined ? vehicleId : collection.vehicleId),
        driverId: isDirect ? null : (driverId !== undefined ? driverId : collection.driverId),
        ...(notes !== undefined && { notes }),
        ...(billNumber !== undefined && { billNumber }),
        ...(collectedAt !== undefined && { collectedAt: new Date(collectedAt) }),
    });

    const updated = await Collection.findByPk(id, { include: collectionIncludes });
    res.status(200).json({ success: true, message: 'Collection updated successfully', data: updated });
});

const cancelCollection = catchAsync(async (req, res) => {
    const { id } = req.params;
    const collection = await Collection.findByPk(id);
    if (!collection) throw new ApiError(404, 'Collection record not found');
    // Verified collections may be cancelled (a wrong entry must be reversible)
    // but never edited — same rule the update path enforces.
    await collection.update({ status: 'Cancelled' });
    res.status(200).json({ success: true, message: 'Collection cancelled successfully' });
});

/**
 * GET /api/collections/aging
 * Receivables aging per shop. Collections are applied FIFO against the
 * shop's orders (oldest first); whatever remains unpaid on each order is
 * bucketed by how old that order is. Opening balance is reported separately
 * and included in the total outstanding.
 */
const getAging = catchAsync(async (req, res) => {
    const shops = await Shop.findAll({
        include: [
            {
                model: Collection,
                as: 'collections',
                required: false,
                where: { status: { [Op.ne]: 'Cancelled' } },
                attributes: ['amountCollected'],
            },
            {
                model: ShopOrder,
                as: 'orders',
                required: false,
                attributes: ['orderId', 'orderCode', 'amount', 'orderDate', 'status'],
            },
        ],
    });

    const now = new Date();
    const dayMs = 24 * 60 * 60 * 1000;

    const rows = shops.map((shop) => {
        const s = shop.toJSON();
        const openingBalance = parseFloat(s.openingBalance) || 0;
        const orders = (s.orders || [])
            .slice()
            .sort((a, b) => new Date(a.orderDate) - new Date(b.orderDate));

        let available = (s.collections || [])
            .reduce((sum, c) => sum + (parseFloat(c.amountCollected) || 0), 0);

        // Payments clear the opening balance first, then orders oldest-first
        const openingUnpaid = Math.max(0, openingBalance - available);
        available = Math.max(0, available - openingBalance);

        const buckets = { current: 0, days31to60: 0, days61to90: 0, over90: 0 };
        let totalUnpaid = 0;

        orders.forEach((o) => {
            const amount = parseFloat(o.amount) || 0;
            const applied = Math.min(available, amount);
            available -= applied;
            const unpaid = amount - applied;
            if (unpaid <= 0) return;

            totalUnpaid += unpaid;
            const ageDays = Math.floor((now - new Date(o.orderDate)) / dayMs);
            if (ageDays <= 30) buckets.current += unpaid;
            else if (ageDays <= 60) buckets.days31to60 += unpaid;
            else if (ageDays <= 90) buckets.days61to90 += unpaid;
            else buckets.over90 += unpaid;
        });

        const totalOutstanding = Number((totalUnpaid + openingUnpaid).toFixed(2));
        const creditLimit = s.creditLimit !== null && s.creditLimit !== undefined
            ? parseFloat(s.creditLimit)
            : null;

        return {
            shopId: s.id,
            shopCode: s.code,
            shopName: s.name,
            owner: s.owner,
            phone: s.phone || null,
            openingBalance: Number(openingUnpaid.toFixed(2)),
            current: Number(buckets.current.toFixed(2)),
            days31to60: Number(buckets.days31to60.toFixed(2)),
            days61to90: Number(buckets.days61to90.toFixed(2)),
            over90: Number(buckets.over90.toFixed(2)),
            totalOutstanding,
            creditLimit,
            overCreditLimit: creditLimit !== null && totalOutstanding > creditLimit,
        };
    }).filter((r) => r.totalOutstanding > 0)
        .sort((a, b) => b.totalOutstanding - a.totalOutstanding);

    const totals = rows.reduce((acc, r) => {
        acc.openingBalance += r.openingBalance;
        acc.current += r.current;
        acc.days31to60 += r.days31to60;
        acc.days61to90 += r.days61to90;
        acc.over90 += r.over90;
        acc.totalOutstanding += r.totalOutstanding;
        return acc;
    }, { openingBalance: 0, current: 0, days31to60: 0, days61to90: 0, over90: 0, totalOutstanding: 0 });

    Object.keys(totals).forEach((k) => { totals[k] = Number(totals[k].toFixed(2)); });

    res.status(200).json({ success: true, count: rows.length, totals, data: rows });
});

/**
 * GET /api/collections/driver-settlement?startDate=&endDate=
 * Day-end cash reconciliation per driver: what they collected from shops
 * (source = Vehicle) in the period, what they handed over, and their
 * all-time balance in hand.
 */
const getDriverSettlements = catchAsync(async (req, res) => {
    const today = toLocalDateString(new Date());
    const startDate = req.query.startDate || today;
    const endDate = req.query.endDate || startDate;

    const collectedAtRange = buildDateRange(startDate, endDate);
    const settlementDateRange = buildDateRange(startDate, endDate, { dateOnly: true });

    const [periodCollections, periodSettlements, allCollections, allSettlements, drivers] = await Promise.all([
        Collection.findAll({
            where: {
                source: 'Vehicle',
                status: { [Op.ne]: 'Cancelled' },
                driverId: { [Op.ne]: null },
                collectedAt: collectedAtRange,
            },
            attributes: [
                'driverId',
                'paymentMode',
                [sequelize.fn('SUM', sequelize.col('amountCollected')), 'amount'],
                [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
            ],
            group: ['driverId', 'paymentMode'],
            raw: true,
        }),
        DriverSettlement.findAll({
            where: { settlementDate: settlementDateRange },
            attributes: [
                'driverId',
                [sequelize.fn('SUM', sequelize.col('amountSettled')), 'amount'],
            ],
            group: ['driverId'],
            raw: true,
        }),
        Collection.findAll({
            where: {
                source: 'Vehicle',
                status: { [Op.ne]: 'Cancelled' },
                driverId: { [Op.ne]: null },
            },
            attributes: [
                'driverId',
                [sequelize.fn('SUM', sequelize.col('amountCollected')), 'amount'],
            ],
            group: ['driverId'],
            raw: true,
        }),
        DriverSettlement.findAll({
            attributes: [
                'driverId',
                [sequelize.fn('SUM', sequelize.col('amountSettled')), 'amount'],
            ],
            group: ['driverId'],
            raw: true,
        }),
        User.findAll({ attributes: ['id', 'firstName', 'lastName', 'phone'], raw: true }),
    ]);

    const driverMap = {};
    drivers.forEach((d) => { driverMap[d.id] = d; });

    const rows = {};
    const ensureRow = (driverId) => {
        if (!rows[driverId]) {
            const d = driverMap[driverId] || {};
            rows[driverId] = {
                driverId,
                driverName: [d.firstName, d.lastName].filter(Boolean).join(' ') || `Driver #${driverId}`,
                phone: d.phone || null,
                periodCollected: 0,
                periodCash: 0,
                periodCount: 0,
                periodSettled: 0,
                totalCollected: 0,
                totalSettled: 0,
                balanceInHand: 0,
            };
        }
        return rows[driverId];
    };

    periodCollections.forEach((r) => {
        const row = ensureRow(r.driverId);
        const amount = parseFloat(r.amount) || 0;
        row.periodCollected += amount;
        row.periodCount += parseInt(r.count) || 0;
        if (r.paymentMode === 'Cash') row.periodCash += amount;
    });
    periodSettlements.forEach((r) => {
        ensureRow(r.driverId).periodSettled = parseFloat(r.amount) || 0;
    });
    allCollections.forEach((r) => {
        ensureRow(r.driverId).totalCollected = parseFloat(r.amount) || 0;
    });
    allSettlements.forEach((r) => {
        ensureRow(r.driverId).totalSettled = parseFloat(r.amount) || 0;
    });

    const data = Object.values(rows).map((r) => ({
        ...r,
        periodCollected: Number(r.periodCollected.toFixed(2)),
        periodCash: Number(r.periodCash.toFixed(2)),
        periodSettled: Number(r.periodSettled.toFixed(2)),
        totalCollected: Number(r.totalCollected.toFixed(2)),
        totalSettled: Number(r.totalSettled.toFixed(2)),
        balanceInHand: Number((r.totalCollected - r.totalSettled).toFixed(2)),
    })).filter((r) => r.periodCollected > 0 || r.periodSettled > 0 || r.balanceInHand !== 0)
        .sort((a, b) => b.balanceInHand - a.balanceInHand);

    res.status(200).json({ success: true, count: data.length, startDate, endDate, data });
});

/**
 * POST /api/collections/driver-settlement
 * Record a cash handover from a driver.
 */
const createDriverSettlement = catchAsync(async (req, res) => {
    const { driverId, amountSettled, settlementDate, notes } = req.body;

    const driver = await User.findByPk(driverId);
    if (!driver) {
        throw new ApiError(404, 'Driver not found');
    }

    const settlement = await DriverSettlement.create({
        driverId,
        amountSettled,
        settlementDate: settlementDate || toLocalDateString(new Date()),
        notes: notes || null,
    });

    res.status(201).json({ success: true, data: settlement });
});

module.exports = {
    getAllCollections,
    getCollectionsByShop,
    getCollectionsByVehicle,
    getCollectionsByOrder,
    createCollection,
    updateCollection,
    cancelCollection,
    getAging,
    getDriverSettlements,
    createDriverSettlement,
};
