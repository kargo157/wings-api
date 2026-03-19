const { Rate, RateDetail, HenType, sequelize } = require('../models');
const { Op } = require('sequelize');
const catchAsync = require('../utils/catchAsync');
const ApiError = require('../utils/ApiError');

// Reusable eager-load config used by all read operations
const rateDetailInclude = {
    model: RateDetail,
    as: 'rateDetails',
    include: {
        model: HenType,
        as: 'henType',
        attributes: ['id', 'code', 'name', 'description'],
    },
};

/**
 * Validate all henTypeIds exist, then bulk-create RateDetail rows.
 * Throws ApiError if any henTypeId is not found.
 */
const createRateDetails = async (rateId, rateDetails, transaction) => {
    const henTypeIds = rateDetails.map((d) => d.henTypeId);
    const foundHenTypes = await HenType.findAll({ where: { id: henTypeIds } });

    if (foundHenTypes.length !== henTypeIds.length) {
        const foundIds = new Set(foundHenTypes.map((h) => h.id));
        const missingId = henTypeIds.find((id) => !foundIds.has(id));
        throw new ApiError(404, `Hen type with ID ${missingId} not found`);
    }

    await RateDetail.bulkCreate(
        rateDetails.map((d) => ({
            rateId,
            henTypeId: d.henTypeId,
            tentativeRate: d.tentativeRate,
            avgWeightPerHen: d.avgWeightPerHen,
        })),
        { transaction }
    );
};

/**
 * Check that no other rate exists for the given date.
 * Pass excludeId to allow updating the current record's date.
 */
const assertDateUnique = async (date, excludeId = null) => {
    const normalizedDate = new Date(date);
    const dateWhere = sequelize.where(
        sequelize.fn('DATE', sequelize.col('date')),
        '=',
        sequelize.fn('DATE', normalizedDate)
    );
    const where = excludeId ? { [Op.and]: [dateWhere, { id: { [Op.ne]: excludeId } }] } : dateWhere;
    const existing = await Rate.findOne({ where });
    if (existing) throw new ApiError(400, 'A rate already exists for this date');
};

/**
 * Create a new rate with rate details for each hen type
 */
const createRate = catchAsync(async (req, res) => {
    const { date, vencob, ctbta, cpwa, rateDetails } = req.body;

    await assertDateUnique(date);

    const t = await sequelize.transaction();
    try {
        const rate = await Rate.create(
            { date: new Date(date), vencob, ctbta, cpwa },
            { transaction: t }
        );

        await createRateDetails(rate.id, rateDetails, t);
        await t.commit();

        const created = await Rate.findByPk(rate.id, { include: rateDetailInclude });
        res.status(201).json({ success: true, data: created });
    } catch (error) {
        await t.rollback();
        throw error;
    }
});

/**
 * Get all rates with their rate details
 */
const getAllRates = catchAsync(async (req, res) => {
    const rates = await Rate.findAll({
        include: rateDetailInclude,
        order: [['date', 'DESC']],
    });

    res.status(200).json({ success: true, count: rates.length, data: rates });
});

/**
 * Get rate by ID with its rate details
 */
const getRateById = catchAsync(async (req, res) => {
    const rate = await Rate.findByPk(req.params.id, { include: rateDetailInclude });

    if (!rate) throw new ApiError(404, 'Rate not found');

    res.status(200).json({ success: true, data: rate });
});

/**
 * Update a rate and its rate details
 */
const updateRate = catchAsync(async (req, res) => {
    const { id } = req.params;
    const { date, vencob, ctbta, cpwa, rateDetails } = req.body;

    const rate = await Rate.findByPk(id);
    if (!rate) throw new ApiError(404, 'Rate not found');

    if (date !== undefined) await assertDateUnique(date, id);

    const t = await sequelize.transaction();
    try {
        if (date !== undefined || vencob !== undefined || ctbta !== undefined || cpwa !== undefined) {
            await rate.update(
                {
                    ...(date !== undefined && { date: new Date(date) }),
                    ...(vencob !== undefined && { vencob }),
                    ...(ctbta !== undefined && { ctbta }),
                    ...(cpwa !== undefined && { cpwa }),
                },
                { transaction: t }
            );
        }

        if (rateDetails) {
            await RateDetail.destroy({ where: { rateId: id }, transaction: t });
            await createRateDetails(id, rateDetails, t);
        }

        await t.commit();

        const updated = await Rate.findByPk(id, { include: rateDetailInclude });
        res.status(200).json({ success: true, data: updated });
    } catch (error) {
        await t.rollback();
        throw error;
    }
});

/**
 * Get today's rate (date-matched to current date)
 */
const getTodayRate = catchAsync(async (req, res) => {
    const today = new Date();
    const rate = await Rate.findOne({
        where: sequelize.where(
            sequelize.fn('DATE', sequelize.col('date')),
            '=',
            sequelize.fn('DATE', today)
        ),
        include: rateDetailInclude,
    });

    if (!rate) throw new ApiError(404, 'No rate found for today');

    res.status(200).json({ success: true, data: rate });
});

/**
 * Delete a rate (soft delete)
 */
const deleteRate = catchAsync(async (req, res) => {
    const rate = await Rate.findByPk(req.params.id);

    if (!rate) throw new ApiError(404, 'Rate not found');

    await rate.destroy();

    res.status(200).json({ success: true, message: 'Rate deleted successfully' });
});

module.exports = { createRate, getAllRates, getRateById, getTodayRate, updateRate, deleteRate };
