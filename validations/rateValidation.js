const Joi = require('joi');

const rateDetailSchema = Joi.object().keys({
    henTypeId: Joi.number().integer().required(),
    tentativeRate: Joi.number().required(),
    avgWeightPerHen: Joi.number().required(),
});

const createRate = {
    body: Joi.object().keys({
        date: Joi.date().required(),
        vencob: Joi.number().required(),
        ctbta: Joi.number().required(),
        cpwa: Joi.number().required(),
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
            vencob: Joi.number(),
            ctbta: Joi.number(),
            cpwa: Joi.number(),
            rateDetails: Joi.array().items(rateDetailSchema).min(1),
        })
        .min(1),
};

module.exports = { createRate, updateRate };
