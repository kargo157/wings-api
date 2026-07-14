const { Rate, RateDetail, HenType, sequelize } = require('../models');
const { Op } = require('sequelize');
const catchAsync = require('../utils/catchAsync');
const ApiError = require('../utils/ApiError');
const { recalcOrderAmountsForDate } = require('../utils/priceCalculations');

const rateDetailInclude = {
    model: RateDetail,
    as: 'rateDetails',
    include: {
        model: HenType,
        as: 'henType',
        attributes: ['id', 'code', 'name', 'description', 'rates'],
    },
};

const createRateDetails = async (rateId, rateDetails, transaction) => {
    const henTypeIds = rateDetails.map((d) => d.henTypeId);
    const foundHenTypes = await HenType.findAll({ where: { id: henTypeIds } });

    if (foundHenTypes.length !== henTypeIds.length) {
        const foundIds = new Set(foundHenTypes.map((h) => h.id));
        const missingId = henTypeIds.find((id) => !foundIds.has(id));
        throw new ApiError(404, `Hen type with ID ${missingId} not found`);
    }

    const henTypeById = new Map(foundHenTypes.map((h) => [h.id, h]));

    // Store values keyed by the hen type's canonical rate names; reject
    // keys that are not configured on the hen type (match is case-insensitive)
    const rows = rateDetails.map((d) => {
        const henType = henTypeById.get(d.henTypeId);
        const rateNames = Array.isArray(henType.rates) ? henType.rates : [];
        const canonicalByLower = new Map(rateNames.map((n) => [String(n).toLowerCase(), n]));

        const values = {};
        for (const [key, value] of Object.entries(d.values || {})) {
            const canonical = canonicalByLower.get(key.toLowerCase());
            if (!canonical) {
                throw new ApiError(
                    400,
                    `'${key}' is not a configured rate name for hen type '${henType.name}'. Allowed: ${rateNames.join(', ')}`
                );
            }
            values[canonical] = value;
        }

        return { rateId, henTypeId: d.henTypeId, values };
    });

    await RateDetail.bulkCreate(rows, { transaction });
};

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

const createRate = catchAsync(async (req, res) => {
    const { date, rateDetails } = req.body;

    await assertDateUnique(date);

    const t = await sequelize.transaction();
    try {
        const rate = await Rate.create(
            { date: new Date(date) },
            { transaction: t }
        );

        await createRateDetails(rate.id, rateDetails, t);
        await t.commit();

        // Bills are priced from the day's rates — sync existing orders
        await recalcOrderAmountsForDate(rate.date);

        const created = await Rate.findByPk(rate.id, { include: rateDetailInclude });
        res.status(201).json({ success: true, data: created });
    } catch (error) {
        await t.rollback();
        throw error;
    }
});

const getAllRates = catchAsync(async (req, res) => {
    const rates = await Rate.findAll({
        include: rateDetailInclude,
        order: [['date', 'DESC']],
    });

    res.status(200).json({ success: true, count: rates.length, data: rates });
});

const getRateById = catchAsync(async (req, res) => {
    const rate = await Rate.findByPk(req.params.id, { include: rateDetailInclude });

    if (!rate) throw new ApiError(404, 'Rate not found');

    res.status(200).json({ success: true, data: rate });
});

const updateRate = catchAsync(async (req, res) => {
    const { id } = req.params;
    const { date, rateDetails } = req.body;

    const rate = await Rate.findByPk(id);
    if (!rate) throw new ApiError(404, 'Rate not found');

    if (date !== undefined) await assertDateUnique(date, id);

    const previousDate = rate.date;

    const t = await sequelize.transaction();
    try {
        if (date !== undefined) {
            await rate.update({ date: new Date(date) }, { transaction: t });
        }

        if (rateDetails) {
            await RateDetail.destroy({ where: { rateId: id }, transaction: t });
            await createRateDetails(id, rateDetails, t);
        }

        await t.commit();

        // Re-price orders on the rate's day; when the date moved, the old
        // day's orders must also be re-priced (their rate is gone)
        await recalcOrderAmountsForDate(rate.date);
        if (date !== undefined && new Date(previousDate).toDateString() !== new Date(rate.date).toDateString()) {
            await recalcOrderAmountsForDate(previousDate);
        }

        const updated = await Rate.findByPk(id, { include: rateDetailInclude });
        res.status(200).json({ success: true, data: updated });
    } catch (error) {
        await t.rollback();
        throw error;
    }
});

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

const deleteRate = catchAsync(async (req, res) => {
    const rate = await Rate.findByPk(req.params.id);

    if (!rate) throw new ApiError(404, 'Rate not found');

    await rate.destroy();

    // The day lost its rates — orders on it revert to N/A
    await recalcOrderAmountsForDate(rate.date);

    res.status(200).json({ success: true, message: 'Rate deleted successfully' });
});

module.exports = { createRate, getAllRates, getRateById, getTodayRate, updateRate, deleteRate };
