const { ShopOrder, Delivery, PoultryOrder, HenType, ShopOrderPoultryOrder } = require('../models');
const { Op } = require('sequelize');
const { deliveredKgForHenType, totalDeliveredKg } = require('./henDeliveryWeights');

/**
 * Loads every non-cancelled ShopOrder supplied by a poultry order code.
 *
 * Resolution goes through the shop_order_poultry_orders link table, which is
 * the authoritative record now that a shop order can draw from several poultry
 * orders. Orders written before that table existed still carry the legacy
 * scalar `shop_orders.poultryOrderCode`, so both are matched.
 *
 * @param {string} poultryOrderCode
 * @returns {Promise<ShopOrder[]>}
 */
const findLinkedShopOrders = async (poultryOrderCode) => {
    const links = await ShopOrderPoultryOrder.findAll({
        where: { poultryOrderCode },
        attributes: ['shopOrderId'],
    });
    const linkedIds = links.map((l) => l.shopOrderId);

    const match = linkedIds.length > 0
        ? { [Op.or]: [{ orderId: { [Op.in]: linkedIds } }, { poultryOrderCode }] }
        : { poultryOrderCode };

    return ShopOrder.findAll({
        where: {
            ...match,
            status: { [Op.ne]: 'Cancelled' },
        },
        include: [{ model: Delivery, as: 'delivery', required: false }],
    });
};

/**
 * Recalculates a PoultryOrder's deliveredWeight from the shop orders it supplied.
 *
 * A poultry order carries exactly one hen type, so it may only claim the weight
 * of *that* hen type. A shop order holding Broiler and Country birds contributes
 * its Broiler kg to the Broiler purchase and its Country kg to the Country one —
 * summing the whole delivery into either would overstate both.
 *
 * When the poultry order has no hen type recorded, the total is used, which is
 * the original behaviour.
 *
 * @param {string} poultryOrderCode
 */
const updatePoultryOrderDeliveredWeight = async (poultryOrderCode) => {
    if (!poultryOrderCode) return;

    try {
        const poultryOrder = await PoultryOrder.findOne({
            where: { poultryOrderCode },
            include: [{ model: HenType, as: 'henType', required: false }],
        });
        if (!poultryOrder) return;

        const shopOrders = await findLinkedShopOrders(poultryOrderCode);
        const henType = poultryOrder.henType;

        let weight = 0;
        for (const order of shopOrders) {
            if (!order.delivery) continue;
            weight += henType
                ? deliveredKgForHenType(order.delivery, henType)
                : totalDeliveredKg(order.delivery);
        }

        await PoultryOrder.update(
            { deliveredWeight: weight },
            { where: { poultryOrderCode } },
        );
    } catch (error) {
        console.error('Error updating poultry delivered weight:', error);
    }
};

/**
 * Recalculates a PoultryOrder's status from how many of its shop orders have
 * been delivered.
 *
 *   none delivered → Loaded, some → In Transit, all → Completed
 *
 * @param {string} poultryOrderCode
 */
const updatePoultryOrderStatus = async (poultryOrderCode) => {
    if (!poultryOrderCode) return;

    try {
        const links = await ShopOrderPoultryOrder.findAll({
            where: { poultryOrderCode },
            attributes: ['shopOrderId'],
        });
        const linkedIds = links.map((l) => l.shopOrderId);

        const match = linkedIds.length > 0
            ? { [Op.or]: [{ orderId: { [Op.in]: linkedIds } }, { poultryOrderCode }] }
            : { poultryOrderCode };

        const orders = await ShopOrder.findAll({ where: match });
        if (orders.length === 0) return;

        const deliveredCount = orders.filter((o) => o.status === 'Delivered').length;

        let status = 'In Transit';
        if (deliveredCount === orders.length) {
            status = 'Completed';
        } else if (deliveredCount === 0) {
            status = 'Loaded';
        }

        await PoultryOrder.update({ status }, { where: { poultryOrderCode } });
    } catch (error) {
        console.error('Error updating poultry order status:', error);
    }
};

module.exports = {
    findLinkedShopOrders,
    updatePoultryOrderDeliveredWeight,
    updatePoultryOrderStatus,
};
