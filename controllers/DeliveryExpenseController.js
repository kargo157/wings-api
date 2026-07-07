const { DeliveryExpense, PoultryOrder, Vehicle, User, sequelize } = require('../models');
const catchAsync = require('../utils/catchAsync');
const ApiError = require('../utils/ApiError');
const { buildDateRange, buildPagination } = require('../utils/queryHelpers');

const expenseIncludes = [
    {
        model: PoultryOrder,
        as: 'poultryOrder',
        required: false,
        attributes: ['id', 'poultryOrderCode', 'date', 'status', 'birds', 'totalWeight', 'deliveredWeight'],
    },
    {
        model: Vehicle,
        as: 'vehicle',
        required: false,
        attributes: ['id', 'registrationNumber', 'vehicleType'],
    },
    {
        model: User,
        as: 'driver',
        required: false,
        attributes: ['id', 'firstName', 'lastName', 'username'],
    },
];

/**
 * GET /api/delivery-expenses
 * List all delivery expenses with related data
 */
const getAllDeliveryExpenses = catchAsync(async (req, res) => {
    const { startDate, endDate, page, limit } = req.query;

    const where = {};
    const dateRange = buildDateRange(startDate, endDate, { dateOnly: true });
    if (dateRange) where.expenseDate = dateRange;

    const pagination = buildPagination(page, limit);

    const expenses = await DeliveryExpense.findAll({
        where,
        include: expenseIncludes,
        order: [['expenseDate', 'DESC'], ['createdAt', 'DESC']],
        ...(pagination ? { limit: pagination.limit, offset: pagination.offset } : {}),
    });

    res.status(200).json({
        success: true,
        count: expenses.length,
        data: expenses,
    });
});

/**
 * GET /api/delivery-expenses/:id
 * Get a single delivery expense by ID
 */
const getDeliveryExpenseById = catchAsync(async (req, res) => {
    const expense = await DeliveryExpense.findByPk(req.params.id, {
        include: expenseIncludes,
    });

    if (!expense) {
        throw new ApiError(404, 'Delivery expense not found');
    }

    res.status(200).json({ success: true, data: expense });
});

/**
 * POST /api/delivery-expenses
 * Create a new delivery expense for a poultry order
 */
const createDeliveryExpense = catchAsync(async (req, res) => {
    const {
        poultryOrderId,
        tiffin = 0,
        lunch = 0,
        dinner = 0,
        tea = 0,
        fine = 0,
        extraCharges = 0,
        startKm,
        endKm,
        expenseDate,
        notes,
    } = req.body;

    // Validate required fields
    if (!poultryOrderId) throw new ApiError(400, 'poultryOrderId is required');
    if (startKm === undefined || startKm === null) throw new ApiError(400, 'startKm is required');
    if (endKm === undefined || endKm === null) throw new ApiError(400, 'endKm is required');
    if (parseFloat(endKm) < parseFloat(startKm)) {
        throw new ApiError(400, 'End KM must be greater than or equal to Start KM');
    }
    for (const [field, val] of Object.entries({ tiffin, lunch, dinner, tea, fine, extraCharges, startKm, endKm })) {
        if (parseFloat(val) < 0) throw new ApiError(400, `${field} cannot be negative`);
    }

    // Fetch the poultry order and validate it's delivered
    const poultryOrder = await PoultryOrder.findByPk(poultryOrderId);
    if (!poultryOrder) throw new ApiError(404, 'Poultry order not found');
    if (poultryOrder.status !== 'Delivered' && poultryOrder.status !== 'Completed') {
        throw new ApiError(400, 'Expenses can only be added for completed/delivered poultry orders');
    }

    // Check for existing expense (enforce one-per-poultry-order)
    const existing = await DeliveryExpense.findOne({ where: { poultryOrderId } });
    if (existing) {
        throw new ApiError(409, 'An expense record already exists for this poultry order. Use update instead.');
    }

    const expense = await DeliveryExpense.create({
        poultryOrderId,
        poultryOrderCode: poultryOrder.poultryOrderCode,
        driverName: poultryOrder.driverName || null,
        driverId: poultryOrder.driverId || null,
        vehicleId: poultryOrder.vehicleId || null,
        registrationNumber: poultryOrder.registrationNumber || null,
        expenseDate: expenseDate || new Date(),
        tiffin: parseFloat(tiffin) || 0,
        lunch: parseFloat(lunch) || 0,
        dinner: parseFloat(dinner) || 0,
        tea: parseFloat(tea) || 0,
        fine: parseFloat(fine) || 0,
        extraCharges: parseFloat(extraCharges) || 0,
        startKm: parseFloat(startKm),
        endKm: parseFloat(endKm),
        notes: notes || null,
    });

    const fullExpense = await DeliveryExpense.findByPk(expense.id, { include: expenseIncludes });

    res.status(201).json({
        success: true,
        message: 'Delivery expense recorded successfully',
        data: fullExpense,
    });
});

/**
 * PUT /api/delivery-expenses/:id
 * Update an existing delivery expense
 */
const updateDeliveryExpense = catchAsync(async (req, res) => {
    const expense = await DeliveryExpense.findByPk(req.params.id);
    if (!expense) throw new ApiError(404, 'Delivery expense not found');

    const {
        tiffin,
        lunch,
        dinner,
        tea,
        fine,
        extraCharges,
        startKm,
        endKm,
        expenseDate,
        notes,
    } = req.body;

    // Validate KM values if provided
    const newStartKm = startKm !== undefined ? parseFloat(startKm) : parseFloat(expense.startKm);
    const newEndKm = endKm !== undefined ? parseFloat(endKm) : parseFloat(expense.endKm);
    if (newEndKm < newStartKm) {
        throw new ApiError(400, 'End KM must be greater than or equal to Start KM');
    }

    // Validate non-negative values
    const numericFields = { tiffin, lunch, dinner, tea, fine, extraCharges, startKm, endKm };
    for (const [field, val] of Object.entries(numericFields)) {
        if (val !== undefined && parseFloat(val) < 0) {
            throw new ApiError(400, `${field} cannot be negative`);
        }
    }

    await expense.update({
        ...(tiffin !== undefined && { tiffin: parseFloat(tiffin) }),
        ...(lunch !== undefined && { lunch: parseFloat(lunch) }),
        ...(dinner !== undefined && { dinner: parseFloat(dinner) }),
        ...(tea !== undefined && { tea: parseFloat(tea) }),
        ...(fine !== undefined && { fine: parseFloat(fine) }),
        ...(extraCharges !== undefined && { extraCharges: parseFloat(extraCharges) }),
        ...(startKm !== undefined && { startKm: parseFloat(startKm) }),
        ...(endKm !== undefined && { endKm: parseFloat(endKm) }),
        ...(expenseDate !== undefined && { expenseDate }),
        ...(notes !== undefined && { notes }),
    });

    const updated = await DeliveryExpense.findByPk(expense.id, { include: expenseIncludes });
    res.status(200).json({ success: true, message: 'Delivery expense updated successfully', data: updated });
});

/**
 * DELETE /api/delivery-expenses/:id
 */
const deleteDeliveryExpense = catchAsync(async (req, res) => {
    const expense = await DeliveryExpense.findByPk(req.params.id);
    if (!expense) throw new ApiError(404, 'Delivery expense not found');

    await expense.destroy();
    res.status(200).json({ success: true, message: 'Delivery expense deleted successfully' });
});

module.exports = {
    getAllDeliveryExpenses,
    getDeliveryExpenseById,
    createDeliveryExpense,
    updateDeliveryExpense,
    deleteDeliveryExpense,
};
