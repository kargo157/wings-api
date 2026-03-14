const Joi = require('joi');

const createHenType = {
    body: Joi.object().keys({
        code: Joi.string().uppercase().trim().required(),
        name: Joi.string().trim().required(),
        description: Joi.string().allow('', null),
        avgWeightPerHen: Joi.number().positive().precision(2).allow(null),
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
            avgWeightPerHen: Joi.number().positive().precision(2).allow(null),
        })
        .min(1),
};

module.exports = {
    createHenType,
    updateHenType,
};
