const { Shop, ShopOrder, PoultryOrder, Delivery, Rate, RateDetail, HenType, RateName, ShopOrderPoultryOrder, sequelize } = require('../models');
const { Op } = require('sequelize');
const { parseHenDeliveries, totalDeliveredKg, entryMatchesHenType } = require('./henDeliveryWeights');

/**
 * Sums delivered weight (kg) from a delivery's henDeliveries JSON.
 */
const getDeliveredWeightKg = (delivery) => totalDeliveredKg(delivery);

const rateInclude = [{
    model: RateDetail,
    as: 'rateDetails',
    include: [{ model: HenType, as: 'henType' }],
}];

/**
 * Rate values live in detail.values keyed by the hen type's configured
 * rate names; match keys case-insensitively.
 */
const getRateValue = (rd, name) => {
    const values = rd?.values || {};
    const match = Object.keys(values).find((k) => k.toLowerCase() === name.toLowerCase());
    return match ? parseFloat(values[match] || 0) : 0;
};

/**
 * Builds a value lookup that also resolves through the rate-name registry's
 * aliases. A renamed rate keeps its old key on historical rate_details rows,
 * so every spelling the name has ever had must find the value — this is what
 * makes renaming a rate name safe for past data and calculations.
 */
const buildRateValueResolver = async () => {
    let groups = [];
    try {
        const rows = await RateName.findAll({ attributes: ['name', 'aliases'], raw: true });
        groups = rows.map((r) => [r.name, ...(r.aliases || [])].map((n) => String(n).toLowerCase()));
    } catch (error) {
        console.error('Rate name registry unavailable; using exact-name lookups only:', error);
    }

    return (rd, name) => {
        const direct = getRateValue(rd, name);
        if (direct > 0) return direct;

        const wanted = String(name || '').toLowerCase();
        const group = groups.find((g) => g.includes(wanted));
        if (!group) return direct;

        for (const candidate of group) {
            if (candidate !== wanted) {
                const value = getRateValue(rd, candidate);
                if (value > 0) return value;
            }
        }
        return direct;
    };
};

/**
 * Finds the Rate published for a calendar date (time component ignored).
 */
const findRateForDate = (date) => Rate.findOne({
    where: sequelize.where(
        sequelize.fn('DATE', sequelize.col('date')),
        '=',
        sequelize.fn('DATE', date),
    ),
    include: rateInclude,
});

/**
 * Picks the RateDetail matching the order's hen type: by henTypeId, else by
 * the hen type named in orderDetails, else the rate's only detail.
 */
const findDetailForOrder = (rate, order) => {
    const details = rate.rateDetails || [];
    if (order.henTypeId) {
        const byId = details.find((rd) => rd.henTypeId === order.henTypeId);
        if (byId) return byId;
    }
    const orderedHenNames = (Array.isArray(order.orderDetails) ? order.orderDetails : [])
        .map((d) => (d.henType || '').toUpperCase())
        .filter(Boolean);
    if (orderedHenNames.length > 0) {
        const byName = details.find((rd) => {
            const code = (rd.henType?.code || '').toUpperCase();
            const name = (rd.henType?.name || '').toUpperCase();
            return orderedHenNames.includes(code) || orderedHenNames.includes(name);
        });
        if (byName) return byName;
    }
    return details.length === 1 ? details[0] : null;
};

/**
 * Picks the RateDetail for one delivered hen-type line, matching the line's
 * hen type name against each detail's hen type code/name.
 *
 * Falls back to the order-level detail when the name matches nothing, so a
 * mis-spelled or unregistered hen type prices exactly as it did before this
 * per-line logic existed rather than silently billing zero.
 */
const findDetailForHenLine = (rate, entry, fallbackDetail) => {
    const details = rate.rateDetails || [];
    const match = details.find((rd) => entryMatchesHenType(entry, rd.henType));
    return match || fallbackDetail;
};

/**
 * Unit price for a rate detail: the shop's chosen rate when it has one, else
 * the standard billing price (falling back to tentative while billing is not
 * yet entered for the day).
 *
 * A shop's chosen rate may not exist for every hen type — the trade rates
 * (CTBTA/CPWA) are published for Broiler, while Country and Layer carry only
 * standard prices. A shop billed on CTBTA taking a few Country birds must
 * still be charged for them, so an unavailable chosen rate falls through to
 * the standard price rather than dropping the line and under-billing.
 */
const priceForDetail = (detail, choosePrice, resolveRateValue) => {
    if (!detail) return 0;

    if (choosePrice) {
        const chosen = resolveRateValue(detail, choosePrice);
        if (chosen > 0) return chosen;
    }

    const billing = resolveRateValue(detail, 'billing price');
    return billing > 0 ? billing : resolveRateValue(detail, 'tentative price');
};

/**
 * Applies the shop's adjustment to a unit price. An additional charge takes the
 * slot when set, otherwise the discount applies.
 */
const effectivePrice = (price, additionalPrice, discountPrice) => (additionalPrice > 0
    ? price + additionalPrice
    : price - discountPrice);

/**
 * Calculates and updates the amount for a given ShopOrder.
 *
 * The bill is ALWAYS priced from the daily Rates sheet — never from the
 * poultry order's purchase prices:
 *
 *   1. Resolve the rate day: the order's explicit rateId wins; otherwise
 *      the linked poultry order's date; otherwise the shop order's own date.
 *   2. Find that day's RateDetail for the order's hen type.
 *   3. Pick the price:
 *        - shop has a chosen/special price (choosePrice = CTBTA/CPWA)
 *          → use that value from the day's rates
 *        - otherwise → the standard 'Billing Price' (falls back to
 *          'Tentative Price' while billing is not yet entered for the day)
 *   4. Amount = effective price × delivered kg
 *      (before delivery: birdCount × 'Avg Weight Per Hen' estimate)
 *      where effective = price + shop.additionalPrice when set,
 *      else price − shop.discountPrice; clamped at 0.
 *
 *   No rate published for the day, no detail for the hen type, or a zero
 *   price → amount is N/A (stored as null, nothing billed).
 *
 * @param {string} orderId - The UUID of the ShopOrder to update
 */
const updateOrderAmount = async (orderId) => {
    if (!orderId) return;

    try {
        const order = await ShopOrder.findByPk(orderId, {
            include: [
                { model: Shop, as: 'shop' },
                { model: Delivery, as: 'delivery' },
                { model: HenType, as: 'henType' },
            ],
        });

        if (!order) return;

        const discountPrice = parseFloat(order.shop ? (order.shop.discountPrice || 0) : 0);
        const additionalPrice = parseFloat(order.shop ? (order.shop.additionalPrice || 0) : 0);
        const deliveredKg = getDeliveredWeightKg(order.delivery);
        const choosePrice = order.shop ? order.shop.choosePrice : null;

        // ── Resolve the day's Rate ──────────────────────────────────────────
        let rate = null;
        if (order.rateId) {
            rate = await Rate.findByPk(order.rateId, { include: rateInclude });
        }
        if (!rate) {
            let pricingDate = order.orderDate || new Date();
            if (order.poultryOrderCode) {
                const poultryOrder = await PoultryOrder.findOne({
                    where: { poultryOrderCode: order.poultryOrderCode },
                    attributes: ['date'],
                });
                if (poultryOrder && poultryOrder.date) pricingDate = poultryOrder.date;
            }
            rate = await findRateForDate(pricingDate);
        }

        if (!rate) {
            // No rates entered for the day yet → nothing to bill
            await order.update({ amount: null });
            return null;
        }

        const detail = findDetailForOrder(rate, order);

        // Lookups resolve through registry aliases so renamed rate names
        // keep pricing both old and new rate rows correctly
        const resolveRateValue = await buildRateValueResolver();

        // ── Bill each delivered hen type at its own rate, then sum ─────────
        // A shop order may draw from several poultry orders, one per hen type,
        // and those types can carry different prices on the day's sheet. An
        // order holding a single hen type produces exactly the same figure as
        // the previous single-rate calculation.
        const henLines = parseHenDeliveries(order.delivery).filter((e) => e.weightKg > 0);

        if (henLines.length > 0) {
            let total = 0;
            let priced = false;

            for (const line of henLines) {
                const lineDetail = findDetailForHenLine(rate, line, detail);
                const price = priceForDetail(lineDetail, choosePrice, resolveRateValue);
                if (price <= 0) continue;

                priced = true;
                total += Math.max(0, effectivePrice(price, additionalPrice, discountPrice) * line.weightKg);
            }

            // No hen type on the order had a usable price → nothing billable
            if (!priced) {
                await order.update({ amount: null });
                return null;
            }

            const amount = total.toFixed(2);
            await order.update({ amount });
            return amount;
        }

        // ── Nothing delivered yet: estimate from birdCount ─────────────────
        if (!detail) {
            await order.update({ amount: null });
            return null;
        }

        const price = priceForDetail(detail, choosePrice, resolveRateValue);
        if (price <= 0) {
            await order.update({ amount: null });
            return null;
        }

        let totalWeightKg = deliveredKg;
        if (totalWeightKg <= 0 && order.birdCount) {
            totalWeightKg = order.birdCount * resolveRateValue(detail, 'avg weight per hen');
        }

        if (totalWeightKg <= 0) {
            await order.update({ amount: null });
            return null;
        }

        const amount = Math.max(0, effectivePrice(price, additionalPrice, discountPrice) * totalWeightKg).toFixed(2);
        await order.update({ amount });
        return amount;

    } catch (error) {
        console.error(`Error calculating amount for order ${orderId}:`, error);
        throw error;
    }
};

/**
 * Recalculates amounts for every ShopOrder priced by the given calendar
 * date — called when a Rate is created, updated, or deleted so bills stay
 * in sync with the day's rates. Covers orders placed on that date and
 * orders linked to poultry orders of that date.
 *
 * @param {Date|string} date - The rate's calendar date
 */
const recalcOrderAmountsForDate = async (date) => {
    if (!date) return;

    try {
        const poultryOrders = await PoultryOrder.findAll({
            where: sequelize.where(
                sequelize.fn('DATE', sequelize.col('date')),
                '=',
                sequelize.fn('DATE', new Date(date)),
            ),
            attributes: ['poultryOrderCode'],
        });
        const codes = poultryOrders.map((po) => po.poultryOrderCode).filter(Boolean);

        // Orders may reference that day's poultry orders through the link table
        // only — e.g. a multi-hen-type order whose primary link is another day.
        let linkedOrderIds = [];
        if (codes.length > 0) {
            const links = await ShopOrderPoultryOrder.findAll({
                where: { poultryOrderCode: { [Op.in]: codes } },
                attributes: ['shopOrderId'],
            });
            linkedOrderIds = [...new Set(links.map((l) => l.shopOrderId))];
        }

        const orderWhere = {
            [Op.or]: [
                sequelize.where(
                    sequelize.fn('DATE', sequelize.col('orderDate')),
                    '=',
                    sequelize.fn('DATE', new Date(date)),
                ),
                ...(codes.length > 0 ? [{ poultryOrderCode: { [Op.in]: codes } }] : []),
                ...(linkedOrderIds.length > 0 ? [{ orderId: { [Op.in]: linkedOrderIds } }] : []),
            ],
        };

        const orders = await ShopOrder.findAll({ where: orderWhere, attributes: ['orderId'] });
        for (const order of orders) {
            await updateOrderAmount(order.orderId);
        }
    } catch (error) {
        console.error(`Error recalculating order amounts for date ${date}:`, error);
    }
};

module.exports = { updateOrderAmount, recalcOrderAmountsForDate };
