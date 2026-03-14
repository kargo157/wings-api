const { Rate, RateDetail, HenType, sequelize } = require('../models');
const { Op } = require('sequelize');
const catchAsync = require('../utils/catchAsync');
const ApiError = require('../utils/ApiError');

/**
 * Create a new rate with rate details for each hen type
 */
const createRate = catchAsync(async (req, res) => {
    const { date, vencob, ctbta, cpwa, rateDetails } = req.body;

    // Validate required fields
    if (!date) {
        throw new ApiError(400, 'date is required');
    }
    if (vencob === undefined || vencob === null) {
        throw new ApiError(400, 'vencob is required');
    }
    if (ctbta === undefined || ctbta === null) {
        throw new ApiError(400, 'ctbta is required');
    }
    if (cpwa === undefined || cpwa === null) {
        throw new ApiError(400, 'cpwa is required');
    }
    if (!rateDetails || !Array.isArray(rateDetails) || rateDetails.length === 0) {
        throw new ApiError(400, 'rateDetails must be a non-empty array');
    }

    // Check if a rate with this date already exists
    const normalizedDate = new Date(date);
    const existingRate = await Rate.findOne({
        where: sequelize.where(sequelize.fn('DATE', sequelize.col('date')), '=', sequelize.fn('DATE', normalizedDate))
    });
    if (existingRate) {
        throw new ApiError(400, 'A rate already exists for this date');
    }

    const t = await sequelize.transaction();

    try {
        // Create the rate record
        const rate = await Rate.create(
            {
                date: new Date(date),
                vencob,
                ctbta,
                cpwa,
            },
            { transaction: t }
        );

        // Validate and create rate details
        const detailRecords = [];
        for (const detail of rateDetails) {
            if (!detail.henTypeId) {
                throw new ApiError(400, 'henTypeId is required in rateDetails');
            }
            if (detail.tentativeRate === undefined || detail.tentativeRate === null) {
                throw new ApiError(400, 'tentativeRate is required in rateDetails');
            }
            if (detail.avgWeightPerHen === undefined || detail.avgWeightPerHen === null) {
                throw new ApiError(400, 'avgWeightPerHen is required in rateDetails');
            }

            // Validate hen type exists
            const henType = await HenType.findByPk(detail.henTypeId);
            if (!henType) {
                throw new ApiError(404, `Hen type with ID ${detail.henTypeId} not found`);
            }

            const rateDetail = await RateDetail.create(
                {
                    rateId: rate.id,
                    henTypeId: detail.henTypeId,
                    tentativeRate: detail.tentativeRate,
                    avgWeightPerHen: detail.avgWeightPerHen,
                },
                { transaction: t }
            );

            detailRecords.push(rateDetail);
        }

        await t.commit();

        // Fetch the created rate with details and henType info
        const createdRate = await Rate.findByPk(rate.id, {
            include: {
                model: RateDetail,
                as: 'rateDetails',
                include: {
                    model: HenType,
                    as: 'henType',
                    attributes: ['id', 'code', 'name', 'description'],
                },
            },
        });

        res.status(201).json({
            success: true,
            data: createdRate,
        });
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
        include: {
            model: RateDetail,
            as: 'rateDetails',
            include: {
                model: HenType,
                as: 'henType',
                attributes: ['id', 'code', 'name', 'description'],
            },
        },
        order: [['date', 'DESC']],
    });

    res.status(200).json({
        success: true,
        count: rates.length,
        data: rates,
    });
});

/**
 * Get rate by ID with its rate details
 */
const getRateById = catchAsync(async (req, res) => {
    const rate = await Rate.findByPk(req.params.id, {
        include: {
            model: RateDetail,
            as: 'rateDetails',
            include: {
                model: HenType,
                as: 'henType',
                attributes: ['id', 'code', 'name', 'description'],
            },
        },
    });

    if (!rate) {
        throw new ApiError(404, 'Rate not found');
    }

    res.status(200).json({
        success: true,
        data: rate,
    });
});

/**
 * Update a rate and its rate details
 */
const updateRate = catchAsync(async (req, res) => {
    const { id } = req.params;
    const { date, vencob, ctbta, cpwa, rateDetails } = req.body;

    const rate = await Rate.findByPk(id);
    if (!rate) {
        throw new ApiError(404, 'Rate not found');
    }

    // Check if updating to a date that already exists
    if (date !== undefined) {
        const normalizedDate = new Date(date);
        const existingRate = await Rate.findOne({
            where: {
                id: { [Op.ne]: id },
                date: sequelize.where(sequelize.fn('DATE', sequelize.col('date')), '=', sequelize.fn('DATE', normalizedDate))
            }
        });
        if (existingRate) {
            throw new ApiError(400, 'A rate already exists for this date');
        }
    }

    const t = await sequelize.transaction();

    try {
        // Update rate fields if provided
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

        // Update rate details if provided
        if (rateDetails && Array.isArray(rateDetails)) {
            // Delete existing rate details
            await RateDetail.destroy({
                where: { rateId: id },
                transaction: t,
            });

            // Create new rate details
            for (const detail of rateDetails) {
                if (!detail.henTypeId) {
                    throw new ApiError(400, 'henTypeId is required in rateDetails');
                }
                if (detail.tentativeRate === undefined || detail.tentativeRate === null) {
                    throw new ApiError(400, 'tentativeRate is required in rateDetails');
                }
                if (detail.avgWeightPerHen === undefined || detail.avgWeightPerHen === null) {
                    throw new ApiError(400, 'avgWeightPerHen is required in rateDetails');
                }

                // Validate hen type exists
                const henType = await HenType.findByPk(detail.henTypeId);
                if (!henType) {
                    throw new ApiError(404, `Hen type with ID ${detail.henTypeId} not found`);
                }

                await RateDetail.create(
                    {
                        rateId: id,
                        henTypeId: detail.henTypeId,
                        tentativeRate: detail.tentativeRate,
                        avgWeightPerHen: detail.avgWeightPerHen,
                    },
                    { transaction: t }
                );
            }
        }

        await t.commit();

        // Fetch updated rate with details
        const updatedRate = await Rate.findByPk(id, {
            include: {
                model: RateDetail,
                as: 'rateDetails',
                include: {
                    model: HenType,
                    as: 'henType',
                    attributes: ['id', 'code', 'name', 'description'],
                },
            },
        });

        res.status(200).json({
            success: true,
            data: updatedRate,
        });
    } catch (error) {
        await t.rollback();
        throw error;
    }
});

/**
 * Delete a rate (soft delete)
 */
const deleteRate = catchAsync(async (req, res) => {
    const rate = await Rate.findByPk(req.params.id);

    if (!rate) {
        throw new ApiError(404, 'Rate not found');
    }

    // Soft delete cascades to rate_details
    await rate.destroy();

    res.status(200).json({
        success: true,
        message: 'Rate deleted successfully',
    });
});

module.exports = {
    createRate,
    getAllRates,
    getRateById,
    updateRate,
    deleteRate,
};
