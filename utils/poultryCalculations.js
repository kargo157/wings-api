const { ShopOrder, Delivery, PoultryOrder } = require('../models');
const { Op } = require('sequelize');

/**
 * Helper to update PoultryOrder deliveredWeight
 * Recalculates the sum of delivered weights from all non-cancelled ShopOrders
 * linked to the given poultryOrderCode.
 * 
 * @param {string} poultryOrderCode 
 */
const updatePoultryOrderDeliveredWeight = async (poultryOrderCode) => {
    if (!poultryOrderCode) return;

    try {
        const shopOrders = await ShopOrder.findAll({
            where: {
                poultryOrderCode,
                status: { [Op.ne]: 'Cancelled' }
            },
            include: [{
                model: Delivery,
                as: 'delivery',
                required: true
            }]
        });

        let totalWeight = 0;

        for (const order of shopOrders) {
            if (order.delivery && order.delivery.henDeliveries) {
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
                        // Handle potential different field names for weight
                        const weight = parseFloat(d.totalWeightKg || d.weight || d.weightKg || 0);
                        if (!isNaN(weight)) {
                            totalWeight += weight;
                        }
                    });
                } else if (typeof deliveries === 'object' && deliveries !== null) {
                    // Handle case where deliveries might be a single object or wrapped
                    // Only if structure is like { totalWeightKg: 100 } (single object)
                    const weight = parseFloat(deliveries.totalWeightKg || deliveries.weight || deliveries.weightKg || 0);
                    if (!isNaN(weight) && weight > 0) {
                        totalWeight += weight;
                    }
                }
            }
        }


        await PoultryOrder.update(
            { deliveredWeight: totalWeight },
            { where: { poultryOrderCode } }
        );
    } catch (error) {
        console.error('Error updating poultry delivered weight:', error);
    }
};

module.exports = {
    updatePoultryOrderDeliveredWeight
};
