const Joi = require('joi');

const createHenType = {
    body: Joi.object().keys({
        code: Joi.string().uppercase().trim().required(),
        name: Joi.string().trim().required(),
        description: Joi.string().allow('', null),
        tentativePrice: Joi.number().precision(2).min(0).allow(null).default(null),
        billingPrice: Joi.number().precision(2).min(0).allow(null).default(null),
        rates: Joi.array().items(Joi.string().trim()).default(['Tentative Price']),
    }),
};

const updateHenType = {
    params: Joi.object().keys({
        id: Joi.number().integer().required(),
    }),
    body: Joi.object()
        .keys({
            code: Joi.string().uppercase().trim(),
            name: Joi.string().trim(),
            description: Joi.string().allow('', null),
            tentativePrice: Joi.number().precision(2).min(0).allow(null),
            billingPrice: Joi.number().precision(2).min(0).allow(null),
            rates: Joi.array().items(Joi.string().trim()),
        })
        .min(1),
};

module.exports = {
    createHenType,
    updateHenType,
};
