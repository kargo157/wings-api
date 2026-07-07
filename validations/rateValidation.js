const Joi = require('joi');

const rateDetailSchema = Joi.object().keys({
    henTypeId: Joi.number().integer().required(),
    tentativeRate: Joi.number().required(),
    avgWeightPerHen: Joi.number().required(),
    vencob: Joi.number().optional().allow(null),
    ctbta: Joi.number().optional().allow(null),
    cpwa: Joi.number().optional().allow(null),
});

const createRate = {
    body: Joi.object().keys({
        date: Joi.date().required(),
        rateDetails: Joi.array().items(rateDetailSchema).min(1).required(),
    }),
};

const updateRate = {
    params: Joi.object().keys({
        id: Joi.number().integer().required(),
    }),
    body: Joi.object()
        .keys({
            date: Joi.date(),
            rateDetails: Joi.array().items(rateDetailSchema).min(1),
        })
        .min(1),
};

module.exports = { createRate, updateRate };
