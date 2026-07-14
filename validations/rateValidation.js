const Joi = require('joi');

const rateDetailSchema = Joi.object().keys({
    henTypeId: Joi.number().integer().required(),
    // Values keyed by the hen type's configured rate names,
    // e.g. { "CTBTA": 95.25, "CPWA": 110.75 }
    values: Joi.object()
        .pattern(Joi.string().trim().min(1), Joi.number().min(0).allow(null))
        .min(1)
        .required(),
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
