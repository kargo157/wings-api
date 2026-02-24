const { Collection, ShopOrder, Shop, Vehicle, User, Delivery, sequelize } = require('../models');
const catchAsync = require('../utils/catchAsync');
const ApiError = require('../utils/ApiError');
const { Op } = require('sequelize');

// Standard includes for collection queries
const collectionIncludes = [
    {
        model: ShopOrder,
        as: 'order',
        attributes: ['orderId', 'orderCode', 'poultryOrderCode', 'shopName', 'shopCode', 'amount', 'status', 'orderDate', 'deliveredAt'],
        include: [
            {
                model: Delivery,
                as: 'delivery',
                required: false,
                attributes: ['id', 'amountReceived', 'deliveryDate', 'status'],
            },
        ],
    },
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
];

/**
 * Compute per-shop-order collection summary
 * totalAmount from shop_order.amount
 * totalCollected = SUM of all non-Cancelled collection records
 * pendingAmount  = totalAmount - totalCollected
 */
const computeOrderSummary = (order, collections) => {
    const totalAmount = parseFloat(order.amount) || 0;
    const totalCollected = collections
        .filter(c => c.status !== 'Cancelled')
        .reduce((sum, c) => sum + (parseFloat(c.amountCollected) || 0), 0);
    const pendingAmount = Math.max(0, totalAmount - totalCollected);

    let collectionStatus;
    if (order.status === 'Ordered' && collections.length === 0) {
        collectionStatus = 'Pending';
    } else if (totalCollected <= 0) {
        collectionStatus = 'Unpaid';
    } else if (totalCollected >= totalAmount && totalAmount > 0) {
        collectionStatus = 'Paid';
    } else {
        collectionStatus = 'Partial';
    }

    return { totalAmount, totalCollected, pendingAmount, collectionStatus };
};

/**
 * GET /api/collections
 * All shop orders with their collection summary + all individual collection records
 */
const getAllCollections = catchAsync(async (req, res) => {
    // Fetch all shop orders with their collections
    const orders = await ShopOrder.findAll({
        include: [
            {
                model: Collection,
                as: 'collections',
                required: false,
                include: [
                    { model: User, as: 'collectedBy', required: false, attributes: ['id', 'firstName', 'lastName', 'username'] },
                    { model: Vehicle, as: 'vehicle', required: false, attributes: ['id', 'registrationNumber', 'vehicleType'] },
                ],
            },
            { model: Shop, as: 'shop', required: false, attributes: ['id', 'code', 'name', 'owner', 'phoneNumber', 'location'] },
            { model: Vehicle, as: 'vehicle', required: false, attributes: ['id', 'registrationNumber', 'vehicleType'] },
            { model: Delivery, as: 'delivery', required: false, attributes: ['id', 'amountReceived', 'status', 'deliveryDate'] },
        ],
        order: [['orderDate', 'DESC']],
    });

    const result = orders.map(order => {
        const o = order.toJSON();
        const { totalAmount, totalCollected, pendingAmount, collectionStatus } = computeOrderSummary(o, o.collections || []);
        return {
            orderId: o.orderId,
            orderCode: o.orderCode,
            poultryOrderCode: o.poultryOrderCode,
            shopName: o.shopName,
            shopCode: o.shopCode,
            shopId: o.shopId,
            shop: o.shop,
            vehicle: o.vehicle,
            orderDate: o.orderDate,
            deliveredAt: o.deliveredAt,
            orderStatus: o.status,
            totalAmount,
            totalCollected,
            pendingAmount,
            collectionStatus,
            collectionsCount: (o.collections || []).filter(c => c.status !== 'Cancelled').length,
            collections: o.collections || [],
        };
    });

    // Global summary
    const summary = {
        totalOrders: result.length,
        totalAmount: result.reduce((s, r) => s + r.totalAmount, 0),
        totalCollected: result.reduce((s, r) => s + r.totalCollected, 0),
        totalPending: result.reduce((s, r) => s + r.pendingAmount, 0),
        paidCount: result.filter(r => r.collectionStatus === 'Paid').length,
        partialCount: result.filter(r => r.collectionStatus === 'Partial').length,
        unpaidCount: result.filter(r => r.collectionStatus === 'Unpaid').length,
        pendingCount: result.filter(r => r.collectionStatus === 'Pending').length,
    };

    res.status(200).json({ success: true, count: result.length, summary, data: result });
});

/**
 * GET /api/collections/by-shop
 * Collections aggregated and grouped per shop
 */
const getCollectionsByShop = catchAsync(async (req, res) => {
    const orders = await ShopOrder.findAll({
        include: [
            {
                model: Collection,
                as: 'collections',
                required: false,
                where: { status: { [Op.ne]: 'Cancelled' } },
                include: [
                    { model: User, as: 'collectedBy', required: false, attributes: ['id', 'firstName', 'lastName', 'username'] },
                ],
            },
            { model: Shop, as: 'shop', required: false },
        ],
        where: { shopId: { [Op.ne]: null } },
    });

    const shopMap = {};
    orders.forEach(order => {
        const o = order.toJSON();
        const shopId = o.shopId;
        if (!shopId) return;

        if (!shopMap[shopId]) {
            shopMap[shopId] = {
                shopId,
                shopName: o.shopName,
                shopCode: o.shopCode,
                shop: o.shop,
                totalAmount: 0,
                totalCollected: 0,
                pendingAmount: 0,
                orders: [],
            };
        }

        const totalAmount = parseFloat(o.amount) || 0;
        const totalCollected = (o.collections || []).reduce((s, c) => s + (parseFloat(c.amountCollected) || 0), 0);
        const pendingAmount = Math.max(0, totalAmount - totalCollected);

        shopMap[shopId].totalAmount += totalAmount;
        shopMap[shopId].totalCollected += totalCollected;
        shopMap[shopId].pendingAmount += pendingAmount;
        shopMap[shopId].orders.push({
            orderId: o.orderId,
            orderCode: o.orderCode,
            orderStatus: o.status,
            totalAmount,
            totalCollected,
            pendingAmount,
            collectionsCount: (o.collections || []).length,
        });
    });

    const shopList = Object.values(shopMap).sort((a, b) => b.pendingAmount - a.pendingAmount);

    res.status(200).json({ success: true, count: shopList.length, data: shopList });
});

/**
 * GET /api/collections/by-vehicle
 * Collections aggregated and grouped per vehicle
 */
const getCollectionsByVehicle = catchAsync(async (req, res) => {
    const collections = await Collection.findAll({
        where: { status: { [Op.ne]: 'Cancelled' }, vehicleId: { [Op.ne]: null } },
        include: [
            { model: Vehicle, as: 'vehicle', required: false, attributes: ['id', 'registrationNumber', 'vehicleType'] },
            { model: ShopOrder, as: 'order', attributes: ['orderId', 'orderCode', 'shopName', 'shopCode', 'amount', 'status'] },
            { model: User, as: 'collectedBy', required: false, attributes: ['id', 'firstName', 'lastName', 'username'] },
        ],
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

/**
 * GET /api/collections/order/:orderId
 * All collection records for a specific shop order with full summary
 */
const getCollectionsByOrder = catchAsync(async (req, res) => {
    const { orderId } = req.params;

    const order = await ShopOrder.findByPk(orderId, {
        include: [
            {
                model: Collection,
                as: 'collections',
                include: [
                    { model: User, as: 'collectedBy', required: false, attributes: ['id', 'firstName', 'lastName', 'username', 'phone'] },
                    { model: Vehicle, as: 'vehicle', required: false, attributes: ['id', 'registrationNumber', 'vehicleType'] },
                ],
                order: [['collectedAt', 'DESC']],
            },
            { model: Shop, as: 'shop', required: false },
            { model: Vehicle, as: 'vehicle', required: false, attributes: ['id', 'registrationNumber', 'vehicleType'] },
            { model: Delivery, as: 'delivery', required: false },
        ],
    });

    if (!order) throw new ApiError(404, 'Order not found');

    const o = order.toJSON();
    const { totalAmount, totalCollected, pendingAmount, collectionStatus } = computeOrderSummary(o, o.collections || []);

    res.status(200).json({
        success: true,
        data: {
            orderId: o.orderId,
            orderCode: o.orderCode,
            shopName: o.shopName,
            shopCode: o.shopCode,
            shop: o.shop,
            vehicle: o.vehicle,
            orderStatus: o.status,
            orderDate: o.orderDate,
            deliveredAt: o.deliveredAt,
            totalAmount,
            totalCollected,
            pendingAmount,
            collectionStatus,
            collections: o.collections || [],
        },
    });
});

/**
 * POST /api/collections
 * Record a new collection payment (supports partial payments)
 */
const createCollection = catchAsync(async (req, res) => {
    const {
        orderId,
        amountCollected,
        paymentMode = 'Cash',
        source = 'Shop',
        collectedById,
        vehicleId,
        notes,
        referenceNumber,
        collectedAt,
    } = req.body;

    if (!orderId) throw new ApiError(400, 'orderId is required');
    if (!amountCollected || parseFloat(amountCollected) <= 0) {
        throw new ApiError(400, 'amountCollected must be a positive number');
    }

    const order = await ShopOrder.findByPk(orderId, {
        include: [{ model: Shop, as: 'shop', required: false }],
    });
    if (!order) throw new ApiError(404, 'Order not found');

    // Validate vehicle exists if provided
    if (vehicleId) {
        const vehicle = await Vehicle.findByPk(vehicleId);
        if (!vehicle) throw new ApiError(404, 'Vehicle not found');
    }

    // Validate collection agent exists if provided
    if (collectedById) {
        const agent = await User.findByPk(collectedById);
        if (!agent) throw new ApiError(404, 'Collection agent (user) not found');
    }

    const newCollection = await Collection.create({
        orderId,
        shopId: order.shopId || null,
        collectedById: collectedById || null,
        vehicleId: vehicleId || null,
        amountCollected: parseFloat(amountCollected),
        paymentMode,
        source,
        status: 'Collected',
        notes: notes || null,
        referenceNumber: referenceNumber || null,
        collectedAt: collectedAt ? new Date(collectedAt) : new Date(),
    });

    // Reload with all associations
    const fullCollection = await Collection.findByPk(newCollection.id, { include: collectionIncludes });
    const c = fullCollection.toJSON();

    // Re-compute summary for this order
    const allCollections = await Collection.findAll({ where: { orderId, status: { [Op.ne]: 'Cancelled' } } });
    const { totalAmount, totalCollected, pendingAmount, collectionStatus } = computeOrderSummary(order.toJSON(), allCollections.map(x => x.toJSON()));

    res.status(201).json({
        success: true,
        message: 'Collection recorded successfully',
        data: {
            collection: c,
            orderSummary: { orderId, totalAmount, totalCollected, pendingAmount, collectionStatus },
        },
    });
});

/**
 * PUT /api/collections/:id
 * Update an existing collection record
 */
const updateCollection = catchAsync(async (req, res) => {
    const { id } = req.params;
    const {
        amountCollected,
        paymentMode,
        source,
        status,
        collectedById,
        vehicleId,
        notes,
        referenceNumber,
        collectedAt,
    } = req.body;

    const collection = await Collection.findByPk(id);
    if (!collection) throw new ApiError(404, 'Collection record not found');

    if (collection.status === 'Verified' && status !== 'Cancelled') {
        throw new ApiError(400, 'A verified collection can only be cancelled, not edited');
    }

    await collection.update({
        ...(amountCollected !== undefined && { amountCollected: parseFloat(amountCollected) }),
        ...(paymentMode !== undefined && { paymentMode }),
        ...(source !== undefined && { source }),
        ...(status !== undefined && { status }),
        ...(collectedById !== undefined && { collectedById }),
        ...(vehicleId !== undefined && { vehicleId }),
        ...(notes !== undefined && { notes }),
        ...(referenceNumber !== undefined && { referenceNumber }),
        ...(collectedAt !== undefined && { collectedAt: new Date(collectedAt) }),
    });

    const updated = await Collection.findByPk(id, { include: collectionIncludes });

    res.status(200).json({ success: true, message: 'Collection updated successfully', data: updated });
});

/**
 * DELETE /api/collections/:id
 * Cancel a collection (soft-cancel via status=Cancelled, not hard delete)
 */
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
