const { Shop, ShopOrder, PoultryOrder, Delivery, Rate, RateDetail, HenType, sequelize } = require('../models');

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

/**
 * Calculates and updates the amount for a given ShopOrder.
 *
 * Price selection rules:
 *   Rate-based (order has rateId — CTBTA/CPWA/VENCOB from the daily Rate):
 *     - price = Rate[shop.choosePrice]
 *     - absent or zero → amount is N/A (stored as null, no calculation)
 *     - Amount = (price + shop.additionalPrice − shop.discountPrice) × delivered kg
 *       (falls back to birdCount × avgWeightPerHen estimate before delivery)
 *
 *   PoultryOrder-based (legacy):
 *     - price = PoultryOrder.billingPrice if set (> 0), else tentativePrice
 *     - both missing or zero → amount is N/A (stored as null)
 *     - Amount = (price − shop.discountPrice) × delivered kg
 *
 * Amounts are clamped at 0 — a discount can never drive them negative.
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
        const wantsChosenRate = choosePrice === 'CTBTA' || choosePrice === 'CPWA';

        // ── Priority 1: shop's chosen CTBTA/CPWA rate ───────────────────────
        // Rate comes from the order's explicit rateId, or the Rate published
        // for the order's date when the shop prices by CTBTA/CPWA
        const rateInclude = [{
            model: RateDetail,
            as: 'rateDetails',
            include: [{ model: HenType, as: 'henType' }],
        }];

        let rate = null;
        if (order.rateId) {
            rate = await Rate.findByPk(order.rateId, { include: rateInclude });
        } else if (wantsChosenRate) {
            rate = await Rate.findOne({
                where: sequelize.where(
                    sequelize.fn('DATE', sequelize.col('date')),
                    '=',
                    sequelize.fn('DATE', order.orderDate || new Date()),
                ),
                include: rateInclude,
            });
        }

        if (rate) {
            // CTBTA/CPWA/VENCOB live on the RateDetail for the order's hen type.
            // Match by henTypeId, else by the hen type named in orderDetails,
            // else use the rate's only detail.
            const details = rate.rateDetails || [];
            const orderedHenNames = (Array.isArray(order.orderDetails) ? order.orderDetails : [])
                .map(d => (d.henType || '').toUpperCase())
                .filter(Boolean);
            let detail = null;
            if (order.henTypeId) {
                detail = details.find(rd => rd.henTypeId === order.henTypeId);
            }
            if (!detail && orderedHenNames.length > 0) {
                detail = details.find(rd => {
                    const code = (rd.henType?.code || '').toUpperCase();
                    const name = (rd.henType?.name || '').toUpperCase();
                    return orderedHenNames.includes(code) || orderedHenNames.includes(name);
                });
            }
            if (!detail && details.length === 1) {
                detail = details[0];
            }

            // Rate values live in detail.values keyed by the hen type's
            // configured rate names; match keys case-insensitively
            const getRateValue = (rd, name) => {
                const values = rd?.values || {};
                const match = Object.keys(values).find((k) => k.toLowerCase() === name.toLowerCase());
                return match ? parseFloat(values[match] || 0) : 0;
            };

            let price = 0;
            if (detail) {
                if (choosePrice === 'CTBTA') {
                    price = getRateValue(detail, 'ctbta');
                } else if (choosePrice === 'CPWA') {
                    price = getRateValue(detail, 'cpwa');
                } else {
                    price = getRateValue(detail, 'vencob');
                }
            }

            if (price > 0) {
                // Prefer actual delivered weight; before delivery, estimate from
                // birdCount × an "Avg Weight Per Hen" value if the hen type defines one
                let totalWeightKg = deliveredKg;
                if (totalWeightKg <= 0 && order.birdCount && detail) {
                    totalWeightKg = order.birdCount * getRateValue(detail, 'avg weight per hen');
                }

                if (totalWeightKg > 0) {
                    // One formula or the other — additional charge takes the
                    // slot when set, else the discount applies
                    const effective = additionalPrice > 0
                        ? price + additionalPrice
                        : price - discountPrice;
                    const amount = Math.max(0, effective * totalWeightKg).toFixed(2);
                    await order.update({ amount });
                    return amount;
                }
            } else if (order.rateId) {
                // Explicitly rate-priced order whose chosen rate is absent/zero → N/A
                await order.update({ amount: null });
                return null;
            }
            // Chosen-rate path unavailable → fall through to poultry order pricing
        }

        // ── PoultryOrder-based calculation (legacy) ─────────────────────────
        if (!order.delivery || !order.poultryOrderCode) return;

        const poultryOrder = await PoultryOrder.findOne({
            where: { poultryOrderCode: order.poultryOrderCode },
        });

        if (!poultryOrder) {
            console.warn(`Poultry Order ${order.poultryOrderCode} not found for ShopOrder ${orderId}`);
            return;
        }

        // Billing price if set, else tentative price; both missing/zero → N/A
        const billing = parseFloat(poultryOrder.billingPrice || 0);
        const tentative = parseFloat(poultryOrder.tentativePrice || 0);
        const price = billing > 0 ? billing : tentative;

        if (price <= 0) {
            await order.update({ amount: null });
            return null;
        }

        const amount = Math.max(0, (price - discountPrice) * deliveredKg).toFixed(2);
        await order.update({ amount });
        return amount;

    } catch (error) {
        console.error(`Error calculating amount for order ${orderId}:`, error);
        throw error;
    }
};

module.exports = { updateOrderAmount };
