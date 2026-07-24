const { PoultryOrder, DeliveryExpense, ShopOrder, Vehicle, sequelize } = require('../models');
const catchAsync = require('../utils/catchAsync');
const { buildDateRange } = require('../utils/queryHelpers');
const { buildFuelContext, deliveryDistanceKm, orderFuelFields } = require('../utils/fuelEstimate');

const getPoultryStats = catchAsync(async (req, res) => {
    const { startDate, endDate } = req.query;

    const poultryDateRange = buildDateRange(startDate, endDate);
    const poultryWhere = poultryDateRange ? { date: poultryDateRange } : {};

    const expenseDateRange = buildDateRange(startDate, endDate, { dateOnly: true });
    const expenseWhere = expenseDateRange ? { expenseDate: expenseDateRange } : {};

    const orderDateRange = buildDateRange(startDate, endDate);
    const orderWhere = orderDateRange ? { orderDate: orderDateRange } : {};

    const stats = await PoultryOrder.findAll({
        where: poultryWhere,
        attributes: [
            [sequelize.fn('COUNT', sequelize.col('id')), 'totalOrders'],
            [sequelize.fn('SUM', sequelize.col('birds')), 'totalBirds'],
            [sequelize.fn('SUM', sequelize.col('totalWeight')), 'totalWeight'],
            [sequelize.fn('SUM', sequelize.col('deliveredWeight')), 'totalDeliveredWeight'],
            [sequelize.literal('SUM("totalWeight" * "tentativePrice")'), 'totalTentativeAmount'],
            [sequelize.literal('SUM("totalWeight" * "billingPrice")'), 'totalBillingAmount'],
            // Purchase cost basis: billing price per order when available,
            // else its tentative price (same fallback as the orders list)
            [sequelize.literal('SUM("totalWeight" * COALESCE(NULLIF("billingPrice", 0), "tentativePrice"))'), 'totalCostAmount']
        ]
    });

    const rawData = stats[0].get({ plain: true });

    const totalOrders = parseInt(rawData.totalOrders) || 0;
    const totalBirds = parseInt(rawData.totalBirds) || 0;
    const totalWeight = parseFloat(rawData.totalWeight) || 0;
    const totalDeliveredWeight = parseFloat(rawData.totalDeliveredWeight) || 0;
    const totalTentativeAmount = parseFloat(rawData.totalTentativeAmount) || 0;
    const totalBillingAmount = parseFloat(rawData.totalBillingAmount) || 0;
    const totalCostAmount = parseFloat(rawData.totalCostAmount) || 0;

    const expenseStats = await DeliveryExpense.findAll({
        where: expenseWhere,
        attributes: [
            [sequelize.literal(`SUM(COALESCE("tiffin", 0) + COALESCE("lunch", 0) + COALESCE("dinner", 0) + COALESCE("tea", 0) + COALESCE("fine", 0) + COALESCE("extraCharges", 0))`), 'totalExpenseAmount']
        ]
    });

    // Fetch total realized shop sales (accounting for discounts)
    const shopSales = await ShopOrder.findAll({
        where: orderWhere,
        attributes: [
            [sequelize.fn('SUM', sequelize.col('amount')), 'totalActualSales']
        ],
        raw: true
    });
    const totalActualSales = parseFloat(shopSales[0]?.totalActualSales) || 0;

    const totalExpenseAmount = parseFloat(expenseStats[0].get('totalExpenseAmount')) || 0;
    const averageBirdWeight = totalBirds > 0 ? Number((totalWeight / totalBirds).toFixed(2)) : 0;

    // Gross difference = realized shop sales − purchase cost − expenses,
    // where each order's cost uses its billing price when available and
    // falls back to its tentative price otherwise
    const totalRevenue = totalActualSales;
    const differenceAmount = totalRevenue > 0
        ? Number((totalRevenue - totalCostAmount - totalExpenseAmount).toFixed(2))
        : 0;

    // ── Advisory fuel estimate: distance (delivery start→end) × vehicle ₹/km ──
    const vehicles = (await Vehicle.findAll({ attributes: ['id', 'diesel'] })).map((v) => v.get({ plain: true }));
    const fuelCtx = buildFuelContext(vehicles);
    const ordersForFuel = await PoultryOrder.findAll({
        where: poultryWhere,
        attributes: ['id', 'vehicleId'],
        include: [{ model: DeliveryExpense, as: 'expense', attributes: ['startKm', 'endKm'] }],
    });
    let totalDistanceKm = 0;
    let totalEstimatedFuelCost = 0;
    for (const order of ordersForFuel) {
        const plain = order.get({ plain: true });
        const fuel = orderFuelFields(deliveryDistanceKm(plain.expense), plain.vehicleId, fuelCtx);
        totalDistanceKm += fuel.distanceKm || 0;
        if (fuel.estimatedFuelCost !== null) { totalEstimatedFuelCost += fuel.estimatedFuelCost; }
    }
    totalDistanceKm = Number(totalDistanceKm.toFixed(2));
    totalEstimatedFuelCost = Number(totalEstimatedFuelCost.toFixed(2));
    const avgFuelCostPerKm = totalDistanceKm > 0 ? Number((totalEstimatedFuelCost / totalDistanceKm).toFixed(2)) : null;

    res.status(200).json({
        success: true,
        data: {
            totalOrders,
            totalBirds,
            totalWeight,
            totalDeliveredWeight,
            averageBirdWeight,
            totalTentativeAmount,
            totalBillingAmount,
            totalCostAmount,
            totalRevenue,
            totalExpenseAmount,
            differenceAmount,
            totalDistanceKm,
            totalEstimatedFuelCost,
            avgFuelCostPerKm
        }
    });
});

module.exports = {
    getPoultryStats
};
