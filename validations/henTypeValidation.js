const Joi = require('joi');

const createHenType = {
    body: Joi.object().keys({
        // blank/omitted → auto-generated (HN001, HN002, ...)
        code: Joi.string().uppercase().trim().allow('', null),
        name: Joi.string().trim().required(),
        description: Joi.string().allow('', null),
        rates: Joi.array().items(Joi.string().trim()).default(['Tentative Price', 'Billing Price']),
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
            rates: Joi.array().items(Joi.string().trim()),
        })
        .min(1),
};

module.exports = {
    createHenType,
    updateHenType,
};
