const { Shop, ShopOrder, PoultryOrder, Delivery, sequelize } = require('../models');

/**
 * Calculates and updates the amount for a given ShopOrder.
 * Amount = (PoultryOrder.billingPrice - Shop.discountPrice) * Delivery.totalWeightKg
 * 
 * @param {string} orderId - The UUID of the ShopOrder to update
 */
const updateOrderAmount = async (orderId) => {
    if (!orderId) return;

    try {
        const order = await ShopOrder.findByPk(orderId, {
            include: [
                { model: Shop, as: 'shop' },
                { model: Delivery, as: 'delivery' }
            ]
        });

        if (!order || !order.delivery || !order.poultryOrderCode) {
            // Cannot calculate if any component is missing
            return;
        }

        const poultryOrder = await PoultryOrder.findOne({
            where: { poultryOrderCode: order.poultryOrderCode }
        });

        if (!poultryOrder) {
            console.warn(`Poultry Order ${order.poultryOrderCode} not found for ShopOrder ${orderId}`);
            return;
        }

        const billingPrice = parseFloat(poultryOrder.billingPrice || 0);
        const discountPrice = parseFloat(order.shop ? (order.shop.discountPrice || 0) : 0);

        let totalWeightKg = 0;

        // Calculate total weight from henDeliveries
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
                deliveries.forEach(d => {
                    const weight = parseFloat(d.totalWeightKg || d.weight || d.weightKg || 0);
                    if (!isNaN(weight)) {
                        totalWeightKg += weight;
                    }
                });
            } else if (typeof deliveries === 'object' && deliveries !== null) {
                const weight = parseFloat(deliveries.totalWeightKg || deliveries.weight || deliveries.weightKg || 0);
                if (!isNaN(weight)) {
                    totalWeightKg += weight;
                }
            }
        }

        const amount = ((billingPrice - discountPrice) * totalWeightKg).toFixed(2);

        // Update the order amount
        await order.update({ amount });

        return amount;

    } catch (error) {
        console.error(`Error calculating amount for order ${orderId}:`, error);
        throw error;
    }
};

module.exports = {
    updateOrderAmount
};
