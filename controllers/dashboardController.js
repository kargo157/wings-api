const { PoultryOrder, ShopOrder, Collection, DeliveryExpense, Shop, Vehicle, sequelize } = require('../models');
const { Op } = require('sequelize');
const catchAsync = require('../utils/catchAsync');
const { buildDateRange, toLocalDateString, sumOrderDetailsBirds } = require('../utils/queryHelpers');

const VEHICLE_DOC_FIELDS = [
    { field: 'serviceDate', label: 'Service' },
    { field: 'insuranceDate', label: 'Insurance' },
    { field: 'fcDueDate', label: 'FC' },
    { field: 'taxDate', label: 'Tax' },
    { field: 'permitDate', label: 'Permit' },
    { field: 'pollutionDate', label: 'Pollution' },
];

/**
 * Collect vehicle documents expiring within `days` (or already expired),
 * including state-wise permits from the permitByState JSON field.
 */
const collectExpiringDocuments = (vehicles, days) => {
    const now = new Date();
    const cutoff = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
    const documents = [];

    vehicles.forEach((vehicle) => {
        const v = vehicle.toJSON ? vehicle.toJSON() : vehicle;

        VEHICLE_DOC_FIELDS.forEach(({ field, label }) => {
            if (!v[field]) return;
            const dueDate = new Date(v[field]);
            if (dueDate <= cutoff) {
                documents.push({
                    vehicleId: v.id,
                    registrationNumber: v.registrationNumber,
                    docType: label,
                    dueDate: toLocalDateString(dueDate),
                    daysLeft: Math.ceil((dueDate - now) / (24 * 60 * 60 * 1000)),
                });
            }
        });

        const permits = v.permitByState || {};
        Object.entries(permits).forEach(([state, dateStr]) => {
            if (!dateStr) return;
            const dueDate = new Date(dateStr);
            if (Number.isNaN(dueDate.getTime())) return;
            if (dueDate <= cutoff) {
                documents.push({
                    vehicleId: v.id,
                    registrationNumber: v.registrationNumber,
                    docType: `Permit (${state})`,
                    dueDate: toLocalDateString(dueDate),
                    daysLeft: Math.ceil((dueDate - now) / (24 * 60 * 60 * 1000)),
                });
            }
        });
    });

    return documents.sort((a, b) => a.daysLeft - b.daysLeft);
};

/**
 * GET /api/dashboard/summary?date=YYYY-MM-DD
 * Owner's daily snapshot: purchases, sales, collections, expenses,
 * total outstanding and expiring vehicle documents.
 */
const getDashboardSummary = catchAsync(async (req, res) => {
    const date = req.query.date || toLocalDateString(new Date());
    const dayRange = buildDateRange(date, date);
    const dayRangeDateOnly = buildDateRange(date, date, { dateOnly: true });

    // Today's purchases (poultry orders)
    const purchaseRows = await PoultryOrder.findAll({
        where: { date: dayRange },
        attributes: [
            [sequelize.fn('COUNT', sequelize.col('id')), 'orders'],
            [sequelize.fn('SUM', sequelize.col('birds')), 'birds'],
            [sequelize.fn('SUM', sequelize.col('totalWeight')), 'weight'],
            [sequelize.literal('SUM("totalWeight" * "tentativePrice")'), 'tentativeAmount'],
            [sequelize.literal('SUM("totalWeight" * "billingPrice")'), 'billingAmount'],
            // Purchase cost: billing price per order when available, else
            // its tentative price (same fallback as the poultry orders list)
            [sequelize.literal('SUM("totalWeight" * COALESCE(NULLIF("billingPrice", 0), "tentativePrice"))'), 'amount'],
        ],
        raw: true,
    });
    const p = purchaseRows[0] || {};

    // Today's sales (shop orders). Birds are counted from the orderDetails
    // JSON — the birdCount column is never populated by the order flow.
    const salesOrders = await ShopOrder.findAll({
        where: { orderDate: dayRange },
        attributes: ['amount', 'orderDetails'],
        raw: true,
    });
    const s = {
        orders: salesOrders.length,
        amount: salesOrders.reduce((sum, o) => sum + (parseFloat(o.amount) || 0), 0),
        birds: salesOrders.reduce((sum, o) => sum + sumOrderDetailsBirds(o.orderDetails), 0),
    };

    // Today's collections, broken down by payment mode
    const collectionRows = await Collection.findAll({
        where: {
            collectedAt: dayRange,
            status: { [Op.ne]: 'Cancelled' },
        },
        attributes: [
            'paymentMode',
            [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
            [sequelize.fn('SUM', sequelize.col('amountCollected')), 'amount'],
        ],
        group: ['paymentMode'],
        raw: true,
    });
    const collectionsByMode = collectionRows.map((r) => ({
        paymentMode: r.paymentMode,
        count: parseInt(r.count) || 0,
        amount: parseFloat(r.amount) || 0,
    }));
    const collectionsTotal = collectionsByMode.reduce((sum, r) => sum + r.amount, 0);

    // Today's driver expenses
    const expenseRows = await DeliveryExpense.findAll({
        where: { expenseDate: dayRangeDateOnly },
        attributes: [
            [sequelize.literal(`SUM(COALESCE("tiffin", 0) + COALESCE("lunch", 0) + COALESCE("dinner", 0) + COALESCE("tea", 0) + COALESCE("fine", 0) + COALESCE("extraCharges", 0))`), 'total'],
        ],
        raw: true,
    });
    const expensesTotal = parseFloat(expenseRows[0]?.total) || 0;

    // All-time outstanding, computed per shop and clamped at zero so an
    // over-collected shop can't mask another shop's dues (matches the
    // aging report and collections overview).
    const [orderTotals, collectionTotals, shops] = await Promise.all([
        ShopOrder.findAll({
            where: { shopId: { [Op.ne]: null } },
            attributes: ['shopId', [sequelize.fn('SUM', sequelize.col('amount')), 'total']],
            group: ['shopId'],
            raw: true,
        }),
        Collection.findAll({
            where: { status: { [Op.ne]: 'Cancelled' } },
            attributes: ['shopId', [sequelize.fn('SUM', sequelize.col('amountCollected')), 'total']],
            group: ['shopId'],
            raw: true,
        }),
        Shop.findAll({ attributes: ['id', 'openingBalance'], raw: true }),
    ]);

    const billedByShop = {};
    orderTotals.forEach((r) => { billedByShop[r.shopId] = parseFloat(r.total) || 0; });
    const collectedByShop = {};
    collectionTotals.forEach((r) => { collectedByShop[r.shopId] = parseFloat(r.total) || 0; });

    let totalBilled = 0;
    let totalCollected = 0;
    let totalOpening = 0;
    let totalOutstanding = 0;
    shops.forEach((shop) => {
        const billed = billedByShop[shop.id] || 0;
        const collected = collectedByShop[shop.id] || 0;
        const opening = parseFloat(shop.openingBalance) || 0;
        totalBilled += billed;
        totalCollected += collected;
        totalOpening += opening;
        totalOutstanding += Math.max(0, billed + opening - collected);
    });
    totalBilled = Number(totalBilled.toFixed(2));
    totalCollected = Number(totalCollected.toFixed(2));
    totalOpening = Number(totalOpening.toFixed(2));
    totalOutstanding = Number(totalOutstanding.toFixed(2));

    // Vehicle documents expiring in the next 30 days
    const vehicles = await Vehicle.findAll({ where: { status: { [Op.ne]: 'Inactive' } } });
    const expiringDocuments = collectExpiringDocuments(vehicles, 30);

    res.status(200).json({
        success: true,
        data: {
            date,
            purchases: {
                orders: parseInt(p.orders) || 0,
                birds: parseInt(p.birds) || 0,
                weight: parseFloat(p.weight) || 0,
                tentativeAmount: parseFloat(p.tentativeAmount) || 0,
                billingAmount: parseFloat(p.billingAmount) || 0,
                amount: parseFloat(p.amount) || 0,
            },
            sales: {
                orders: parseInt(s.orders) || 0,
                birds: parseInt(s.birds) || 0,
                amount: parseFloat(s.amount) || 0,
            },
            collections: {
                total: collectionsTotal,
                byMode: collectionsByMode,
            },
            expenses: {
                total: expensesTotal,
            },
            outstanding: {
                totalBilled,
                totalCollected,
                totalOpening,
                totalOutstanding,
            },
            expiringDocuments,
        },
    });
});

module.exports = {
    getDashboardSummary,
    collectExpiringDocuments,
};
