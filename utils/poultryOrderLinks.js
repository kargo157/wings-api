const { PoultryOrder, ShopOrderPoultryOrder } = require('../models');
const ApiError = require('./ApiError');

/**
 * Links between a ShopOrder and the PoultryOrders that supplied its birds.
 *
 * A poultry order carries exactly one hen type, so a shop order containing
 * several hen types needs one link per type. `shop_orders.poultryOrderCode`
 * remains the *primary* link — the first code supplied — so every existing
 * query, report, delivery-summary grouping and expense mapping that reads that
 * column keeps working untouched.
 */

/**
 * Normalizes the poultry order codes carried by a request body.
 *
 * Accepts either the original scalar `poultryOrderCode` or the new
 * `poultryOrderCodes` array. Returns null when the body mentions neither
 * (meaning "leave links alone"), or [] when it explicitly clears them.
 *
 * @param {object} body - request body
 * @returns {string[]|null} de-duplicated codes, or null if not specified
 */
const resolveRequestedCodes = (body = {}) => {
    const hasArray = 'poultryOrderCodes' in body;
    const hasScalar = 'poultryOrderCode' in body;
    if (!hasArray && !hasScalar) return null;

    const raw = hasArray ? body.poultryOrderCodes : body.poultryOrderCode;
    if (raw === null || raw === undefined || raw === '') return [];

    const list = Array.isArray(raw) ? raw : [raw];
    const cleaned = list.map((c) => String(c).trim()).filter(Boolean);
    return [...new Set(cleaned)];
};

/**
 * Loads the poultry orders for the given codes, preserving the caller's order
 * so the first code stays primary. Throws if any code is unknown.
 *
 * @param {string[]} codes
 * @param {object} [options] - { transaction }
 * @returns {Promise<PoultryOrder[]>}
 */
const loadPoultryOrders = async (codes, options = {}) => {
    if (!codes || codes.length === 0) return [];

    const found = await PoultryOrder.findAll({
        where: { poultryOrderCode: codes },
        transaction: options.transaction,
    });

    const byCode = new Map(found.map((po) => [po.poultryOrderCode, po]));
    const missing = codes.filter((c) => !byCode.has(c));
    if (missing.length > 0) {
        throw new ApiError(
            400,
            missing.length === 1
                ? `Poultry Order with code ${missing[0]} not found`
                : `Poultry Orders not found: ${missing.join(', ')}`,
        );
    }

    return codes.map((c) => byCode.get(c));
};

/**
 * Replaces a shop order's poultry order links with exactly the given codes.
 *
 * The first code becomes primary and is what callers should write back to
 * `shop_orders.poultryOrderCode`.
 *
 * @param {string} shopOrderId
 * @param {string[]} codes - ordered; first is primary. [] clears all links.
 * @param {object} [options] - { transaction }
 * @returns {Promise<{primaryCode: string|null, poultryOrders: PoultryOrder[]}>}
 */
const syncPoultryOrderLinks = async (shopOrderId, codes, options = {}) => {
    const { transaction } = options;
    const poultryOrders = await loadPoultryOrders(codes, { transaction });

    await ShopOrderPoultryOrder.destroy({ where: { shopOrderId }, transaction });

    if (poultryOrders.length === 0) {
        return { primaryCode: null, poultryOrders: [] };
    }

    await ShopOrderPoultryOrder.bulkCreate(
        poultryOrders.map((po, index) => ({
            shopOrderId,
            poultryOrderId: po.id,
            poultryOrderCode: po.poultryOrderCode,
            // Copied from the poultry order — a poultry order *is* one hen type.
            henTypeId: po.henTypeId,
            isPrimary: index === 0,
        })),
        { transaction },
    );

    return { primaryCode: poultryOrders[0].poultryOrderCode, poultryOrders };
};

/**
 * Every poultry order code linked to a shop order, primary first.
 *
 * Falls back to the legacy scalar column when no link rows exist, so orders
 * written before this table existed still resolve.
 *
 * @param {object} shopOrder - a ShopOrder instance or plain object
 * @returns {string[]}
 */
const codesForOrder = (shopOrder) => {
    if (!shopOrder) return [];

    const links = shopOrder.poultryOrderLinks || [];
    if (links.length > 0) {
        const sorted = [...links].sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary));
        return sorted.map((l) => l.poultryOrderCode).filter(Boolean);
    }

    return shopOrder.poultryOrderCode ? [shopOrder.poultryOrderCode] : [];
};

/**
 * Shop order IDs supplied by a poultry order code, via the link table with a
 * fallback to the legacy scalar column.
 *
 * @param {string} poultryOrderCode
 * @returns {Promise<string[]>}
 */
const shopOrderIdsForCode = async (poultryOrderCode) => {
    if (!poultryOrderCode) return [];

    const links = await ShopOrderPoultryOrder.findAll({
        where: { poultryOrderCode },
        attributes: ['shopOrderId'],
    });
    return [...new Set(links.map((l) => l.shopOrderId))];
};

module.exports = {
    resolveRequestedCodes,
    loadPoultryOrders,
    syncPoultryOrderLinks,
    codesForOrder,
    shopOrderIdsForCode,
};
