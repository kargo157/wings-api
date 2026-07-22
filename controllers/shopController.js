const { Shop, ShopOrder, Collection } = require('../models');
const { Op } = require('sequelize');
const catchAsync = require('../utils/catchAsync');
const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');
const { createWithSequentialCode } = require('../utils/codeGenerator');

/**
 * Create a new shop. When no code is supplied one is auto-generated in
 * sequence (SH001, SH002, ...).
 */
const createShop = catchAsync(async (req, res) => {
    const shop = await createWithSequentialCode(Shop, req.body, { prefix: 'SH' });
    res.status(201).json({
        success: true,
        data: shop,
    });
});

/**
 * Get all shops
 */
const getAllShops = catchAsync(async (req, res) => {
    const shops = await Shop.findAll();
    res.status(200).json({
        success: true,
        count: shops.length,
        data: shops,
    });
});

/**
 * Get shop by ID
 */
const getShopById = catchAsync(async (req, res) => {
    const shop = await Shop.findByPk(req.params.id);

    if (!shop) {
        throw new ApiError(404, 'Shop not found');
    }

    res.status(200).json({
        success: true,
        data: shop,
    });
});

/**
 * Update shop
 */
const updateShop = catchAsync(async (req, res) => {
    const shop = await Shop.findByPk(req.params.id);

    if (!shop) {
        throw new ApiError(404, 'Shop not found');
    }

    await shop.update(req.body);

    res.status(200).json({
        success: true,
        data: shop,
    });
});

/**
 * Delete shop (soft delete)
 */
const deleteShop = catchAsync(async (req, res) => {
    const shop = await Shop.findByPk(req.params.id);

    if (!shop) {
        throw new ApiError(404, 'Shop not found');
    }

    await shop.destroy();

    res.status(200).json({
        success: true,
        message: 'Shop deleted successfully',
    });
});

/**
 * GET /api/shops/:id/ledger?startDate=&endDate=
 * Chronological statement for a shop: orders (debits) and collections
 * (credits) with a running balance. Opening balance for the period is
 * shop.openingBalance plus all activity before startDate.
 */
const getShopLedger = catchAsync(async (req, res) => {
    const shop = await Shop.findByPk(req.params.id);
    if (!shop) {
        throw new ApiError(404, 'Shop not found');
    }

    const { startDate, endDate } = req.query;

    const [orders, collections] = await Promise.all([
        ShopOrder.findAll({
            where: { shopCode: shop.code },
            attributes: ['orderId', 'orderCode', 'orderDate', 'amount', 'status'],
            raw: true,
        }),
        Collection.findAll({
            where: { shopId: shop.id, status: { [Op.ne]: 'Cancelled' } },
            attributes: ['id', 'collectedAt', 'amountCollected', 'paymentMode', 'billNumber', 'source'],
            raw: true,
        }),
    ]);

    const entries = [
        ...orders.map((o) => ({
            date: o.orderDate,
            type: 'order',
            reference: o.orderCode,
            description: `Order ${o.orderCode} (${o.status})`,
            debit: parseFloat(o.amount) || 0,
            credit: 0,
        })),
        ...collections.map((c) => ({
            date: c.collectedAt,
            type: 'collection',
            reference: c.billNumber || null,
            description: `Payment received (${c.paymentMode}${c.source === 'Vehicle' ? ', via driver' : ''})`,
            debit: 0,
            credit: parseFloat(c.amountCollected) || 0,
        })),
    ].sort((a, b) => new Date(a.date) - new Date(b.date));

    const periodStart = startDate ? new Date(`${startDate}T00:00:00`) : null;
    const periodEnd = endDate ? new Date(`${endDate}T23:59:59.999`) : null;

    let openingBalance = parseFloat(shop.openingBalance) || 0;
    const periodEntries = [];
    entries.forEach((e) => {
        const d = new Date(e.date);
        if (periodStart && d < periodStart) {
            openingBalance += e.debit - e.credit;
        } else if (!periodEnd || d <= periodEnd) {
            periodEntries.push(e);
        }
    });

    let balance = openingBalance;
    const ledger = periodEntries.map((e) => {
        balance += e.debit - e.credit;
        return { ...e, balance: Number(balance.toFixed(2)) };
    });

    res.status(200).json({
        success: true,
        data: {
            shop: {
                id: shop.id,
                code: shop.code,
                name: shop.name,
                owner: shop.owner,
                phone: shop.phone,
                creditLimit: shop.creditLimit !== null ? parseFloat(shop.creditLimit) : null,
            },
            openingBalance: Number(openingBalance.toFixed(2)),
            closingBalance: Number(balance.toFixed(2)),
            totalDebits: Number(ledger.reduce((s, e) => s + e.debit, 0).toFixed(2)),
            totalCredits: Number(ledger.reduce((s, e) => s + e.credit, 0).toFixed(2)),
            entries: ledger,
        },
    });
});

module.exports = {
    createShop,
    getAllShops,
    getShopById,
    updateShop,
    deleteShop,
    getShopLedger,
};
