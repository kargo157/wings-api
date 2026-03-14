const Joi = require('joi');

const createShop = {
  body: Joi.object().keys({
    code: Joi.string().required(),
    name: Joi.string().required(),
    owner: Joi.string().allow('', null),
    phoneNumber: Joi.string().allow('', null),
    location: Joi.string().allow('', null),
    status: Joi.string().valid('Active', 'Inactive'),
    discountPrice: Joi.number().min(0),
  }),
};

const updateShop = {
  params: Joi.object().keys({
    id: Joi.number().integer().required(),
  }),
  body: Joi.object()
    .keys({
      code: Joi.string(),
      name: Joi.string(),
      owner: Joi.string().allow('', null),
      phoneNumber: Joi.string().allow('', null),
      location: Joi.string().allow('', null),
      status: Joi.string().valid('Active', 'Inactive'),
      discountPrice: Joi.number().min(0),
    })
    .min(1),
};

module.exports = {
  createShop,
  updateShop,
};
