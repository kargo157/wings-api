const { PoultryOrder, DeliveryExpense, sequelize } = require('../models');
const catchAsync = require('../utils/catchAsync');

const getPoultryStats = catchAsync(async (req, res) => {
    const stats = await PoultryOrder.findAll({
        attributes: [
            [sequelize.fn('COUNT', sequelize.col('id')), 'totalOrders'],
            [sequelize.fn('SUM', sequelize.col('birds')), 'totalBirds'],
            [sequelize.fn('SUM', sequelize.col('totalWeight')), 'totalWeight'],
            [sequelize.fn('SUM', sequelize.col('deliveredWeight')), 'totalDeliveredWeight'],
            [sequelize.literal('SUM("totalWeight" * "tentativePrice")'), 'totalTentativeAmount'],
            [sequelize.literal('SUM("totalWeight" * "billingPrice")'), 'totalBillingAmount']
        ]
    });

    const rawData = stats[0].get({ plain: true });

    const totalOrders = parseInt(rawData.totalOrders) || 0;
    const totalBirds = parseInt(rawData.totalBirds) || 0;
    const totalWeight = parseFloat(rawData.totalWeight) || 0;
    const totalDeliveredWeight = parseFloat(rawData.totalDeliveredWeight) || 0;
    const totalTentativeAmount = parseFloat(rawData.totalTentativeAmount) || 0;
    const totalBillingAmount = parseFloat(rawData.totalBillingAmount) || 0;

    const expenseStats = await DeliveryExpense.findAll({
        attributes: [
            [sequelize.literal(`SUM(COALESCE("tiffin", 0) + COALESCE("lunch", 0) + COALESCE("dinner", 0) + COALESCE("tea", 0) + COALESCE("fine", 0) + COALESCE("extraCharges", 0))`), 'totalExpenseAmount']
        ]
    });

    const { ShopOrder } = require('../models');

    // Fetch total realized shop sales (accounting for discounts)
    const shopSales = await ShopOrder.findAll({
        attributes: [
            [sequelize.fn('SUM', sequelize.col('amount')), 'totalActualSales']
        ],
        raw: true
    });
    const totalActualSales = parseFloat(shopSales[0]?.totalActualSales) || 0;

    const totalExpenseAmount = parseFloat(expenseStats[0].get('totalExpenseAmount')) || 0;
    const averageBirdWeight = totalBirds > 0 ? Number((totalWeight / totalBirds).toFixed(2)) : 0;

    // Revenue is actual sales if available, fallback to theoretical billing amount if none exist
    const finalRevenue = totalActualSales > 0 ? totalActualSales : totalBillingAmount;
    const differenceAmount = Number((finalRevenue - totalTentativeAmount - totalExpenseAmount).toFixed(2));

    res.status(200).json({
        success: true,
        data: {
            totalOrders,
            totalBirds,
            totalWeight,
            totalDeliveredWeight,
            averageBirdWeight,
            totalTentativeAmount,
            totalBillingAmount: finalRevenue,
            totalExpenseAmount,
            differenceAmount
        }
    });
});

module.exports = {
    getPoultryStats
};
