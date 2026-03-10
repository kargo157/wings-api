const { Collection, ShopOrder, Shop, Vehicle, User, Delivery, sequelize } = require('../models');
const catchAsync = require('../utils/catchAsync');
const ApiError = require('../utils/ApiError');
const { Op } = require('sequelize');

// Standard includes for collection queries
const collectionIncludes = [
    {
        model: Shop,
        as: 'shop',
        required: false,
        attributes: ['id', 'code', 'name', 'owner', 'phoneNumber', 'location'],
    },
    {
        model: User,
        as: 'collectedBy',
        required: false,
        attributes: ['id', 'firstName', 'lastName', 'username', 'phone', 'role'],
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
        attributes: ['id', 'firstName', 'lastName', 'username'],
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
                phoneNumber: s.phoneNumber,
                location: s.location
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

    if (vehicleId) {
        const vehicle = await Vehicle.findByPk(vehicleId);
        if (!vehicle) throw new ApiError(404, 'Vehicle not found');
    }

    // Single lookup: find the collecting agent (or fall back to any admin/manager)
    let agent = collectedById
        ? await User.findByPk(collectedById)
        : await User.findOne({ where: { role: { [Op.in]: ['admin', 'manager'] } } });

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

    if (collection.status === 'Verified' && status !== 'Cancelled') {
        throw new ApiError(400, 'A verified collection can only be cancelled, not edited');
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
    if (collection.status === 'Verified') {
        throw new ApiError(400, 'Cannot cancel a verified collection. Contact a manager.');
    }
    await collection.update({ status: 'Cancelled' });
    res.status(200).json({ success: true, message: 'Collection cancelled successfully' });
});

module.exports = {
    getAllCollections,
    getCollectionsByShop,
    getCollectionsByVehicle,
    getCollectionsByOrder,
    createCollection,
    updateCollection,
    cancelCollection,
};
