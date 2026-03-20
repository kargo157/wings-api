const { Shop, ShopOrder, PoultryOrder, Delivery, Rate, HenType, sequelize } = require('../models');

/**
 * Calculates and updates the amount for a given ShopOrder.
 *
 * When a rateId is set on the order:
 *   Amount = (Rate[shop.choosePrice] - shop.discountPrice + shop.additionalPrice) × totalBirdWeightKg
 *   where totalBirdWeightKg = birdCount × HenType.avgWeightPerHen
 *
 * Otherwise falls back to legacy PoultryOrder-based calculation:
 *   Amount = (PoultryOrder.billingPrice - shop.discountPrice) × Delivery.totalWeightKg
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

        let billingPrice = 0;
        let totalWeightKg = 0;

        if (order.rateId) {
            // Rate-based pricing
            const rate = await Rate.findByPk(order.rateId);
            if (!rate) return;

            // Select price field based on shop.choosePrice preference
            const choosePrice = order.shop ? order.shop.choosePrice : null;
            if (choosePrice === 'CTBTA') {
                billingPrice = parseFloat(rate.ctbta || 0);
            } else if (choosePrice === 'CPWA') {
                billingPrice = parseFloat(rate.cpwa || 0);
            } else {
                billingPrice = parseFloat(rate.vencob || 0);
            }

            // Weight = birdCount × avgWeightPerHen from the linked RateDetail
            if (order.birdCount && order.rate?.rateDetails) {
                const detail = order.rate.rateDetails.find(rd => rd.henTypeId === order.henTypeId);
                if (detail) {
                    totalWeightKg = order.birdCount * parseFloat(detail.avgWeightPerHen || 0);
                }
            }

            const amount = ((billingPrice - discountPrice + additionalPrice) * totalWeightKg).toFixed(2);
            await order.update({ amount });
            return amount;
        }

        // Legacy: PoultryOrder-based calculation
        if (!order.delivery || !order.poultryOrderCode) return;

        const poultryOrder = await PoultryOrder.findOne({
            where: { poultryOrderCode: order.poultryOrderCode },
        });

        if (!poultryOrder) {
            console.warn(`Poultry Order ${order.poultryOrderCode} not found for ShopOrder ${orderId}`);
            return;
        }

        billingPrice = parseFloat(poultryOrder.billingPrice || 0);

        if (order.delivery.henDeliveries) {
            let deliveries = order.delivery.henDeliveries;

            if (typeof deliveries === 'string') {
                try {
                    deliveries = JSON.parse(deliveries);
                } catch (e) {
                    deliveries = [];
                }
            }

            if (Array.isArray(deliveries)) {
                deliveries.forEach((d) => {
                    const weight = parseFloat(d.totalWeightKg || d.weight || d.weightKg || 0);
                    if (!isNaN(weight)) totalWeightKg += weight;
                });
            } else if (typeof deliveries === 'object' && deliveries !== null) {
                const weight = parseFloat(deliveries.totalWeightKg || deliveries.weight || deliveries.weightKg || 0);
                if (!isNaN(weight)) totalWeightKg += weight;
            }
        }

        const amount = ((billingPrice - discountPrice) * totalWeightKg).toFixed(2);
        await order.update({ amount });
        return amount;

    } catch (error) {
        console.error(`Error calculating amount for order ${orderId}:`, error);
        throw error;
    }
};

module.exports = { updateOrderAmount };
