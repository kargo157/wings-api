const Joi = require('joi');

const createZone = {
    body: Joi.object().keys({
        name: Joi.string().trim().min(1).max(100).required(),
        description: Joi.string().trim().max(255).allow('', null),
    }),
};

const updateZone = {
    params: Joi.object().keys({
        id: Joi.number().integer().required(),
    }),
    body: Joi.object()
        .keys({
            name: Joi.string().trim().min(1).max(100),
            description: Joi.string().trim().max(255).allow('', null),
        })
        .min(1),
};

module.exports = {
    createZone,
    updateZone,
};
