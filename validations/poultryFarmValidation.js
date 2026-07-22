const Joi = require('joi');

const farmFields = {
    code: Joi.string().trim(),
    name: Joi.string().trim(),
    location: Joi.string().allow('', null),
    owner: Joi.string().allow('', null),
    pointOfContactName: Joi.string().allow('', null),
    pointOfContactPhone: Joi.string().allow('', null),
    phone: Joi.string().allow('', null),
    status: Joi.string().valid('Active', 'Inactive'),
};

const createPoultryFarm = {
    body: Joi.object().keys({
        ...farmFields,
        // blank/omitted → auto-generated (PH001, PH002, ...)
        code: farmFields.code.allow('', null),
        name: farmFields.name.required(),
    }),
};

const updatePoultryFarm = {
    params: Joi.object().keys({
        id: Joi.number().integer().required(),
    }),
    body: Joi.object().keys(farmFields).min(1),
};

module.exports = {
    createPoultryFarm,
    updatePoultryFarm,
};
