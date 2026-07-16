const Joi = require('joi');

const createRateName = {
    body: Joi.object().keys({
        name: Joi.string().trim().min(1).max(100).required(),
    }),
};

const updateRateName = {
    params: Joi.object().keys({
        id: Joi.number().integer().required(),
    }),
    body: Joi.object().keys({
        name: Joi.string().trim().min(1).max(100).required(),
    }),
};

module.exports = {
    createRateName,
    updateRateName,
};
