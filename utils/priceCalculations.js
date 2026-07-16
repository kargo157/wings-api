const { Shop, ShopOrder, PoultryOrder, Delivery, Rate, RateDetail, HenType, RateName, sequelize } = require('../models');
const { Op } = require('sequelize');

/**
 * Sums delivered weight (kg) from a delivery's henDeliveries JSON.
 */
const getDeliveredWeightKg = (delivery) => {
    if (!delivery || !delivery.henDeliveries) return 0;

    let deliveries = delivery.henDeliveries;
    if (typeof deliveries === 'string') {
        try {
            deliveries = JSON.parse(deliveries);
        } catch (e) {
            deliveries = [];
        }
    }

    let totalWeightKg = 0;
    if (Array.isArray(deliveries)) {
        deliveries.forEach((d) => {
            const weight = parseFloat(d.totalWeightKg || d.weight || d.weightKg || 0);
            if (!isNaN(weight)) totalWeightKg += weight;
        });
    } else if (typeof deliveries === 'object' && deliveries !== null) {
        const weight = parseFloat(deliveries.totalWeightKg || deliveries.weight || deliveries.weightKg || 0);
        if (!isNaN(weight)) totalWeightKg += weight;
    }
    return totalWeightKg;
};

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
        if (!detail) {
            await order.update({ amount: null });
            return null;
        }

        // ── Pick the price: shop's chosen rate, else standard billing ──────
        // Lookups resolve through registry aliases so renamed rate names
        // keep pricing both old and new rate rows correctly
        const resolveRateValue = await buildRateValueResolver();
        let price = 0;
        if (choosePrice) {
            price = resolveRateValue(detail, choosePrice);
        } else {
            price = resolveRateValue(detail, 'billing price');
            if (price <= 0) price = resolveRateValue(detail, 'tentative price');
        }

        if (price <= 0) {
            await order.update({ amount: null });
            return null;
        }

        // Prefer actual delivered weight; before delivery, estimate from
        // birdCount × an "Avg Weight Per Hen" value if the hen type defines one
        let totalWeightKg = deliveredKg;
        if (totalWeightKg <= 0 && order.birdCount) {
            totalWeightKg = order.birdCount * resolveRateValue(detail, 'avg weight per hen');
        }

        if (totalWeightKg <= 0) {
            await order.update({ amount: null });
            return null;
        }

        // One formula or the other — additional charge takes the
        // slot when set, else the discount applies
        const effective = additionalPrice > 0
            ? price + additionalPrice
            : price - discountPrice;
        const amount = Math.max(0, effective * totalWeightKg).toFixed(2);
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

        const orderWhere = {
            [Op.or]: [
                sequelize.where(
                    sequelize.fn('DATE', sequelize.col('orderDate')),
                    '=',
                    sequelize.fn('DATE', new Date(date)),
                ),
                ...(codes.length > 0 ? [{ poultryOrderCode: { [Op.in]: codes } }] : []),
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
