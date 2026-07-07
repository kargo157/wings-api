const Joi = require('joi');

const addressFields = {
  zone: Joi.string().allow('', null),
  city: Joi.string().allow('', null),
  district: Joi.string().allow('', null),
  state: Joi.string().allow('', null),
  pin_code: Joi.string().allow('', null),
  country: Joi.string().allow('', null),
};

const pricingFields = {
  discountPrice: Joi.number().min(0),
  additionalPrice: Joi.number().min(0),
  choosePrice: Joi.string().valid('CTBTA', 'CPWA').allow('', null),
  phone: Joi.string().max(20).allow('', null),
  openingBalance: Joi.number(),
  creditLimit: Joi.number().min(0).allow(null),
};

const createShop = {
  body: Joi.object().keys({
    code: Joi.string().required(),
    name: Joi.string().required(),
    owner: Joi.string().allow('', null),
    status: Joi.string().valid('Active', 'Inactive'),
    ...addressFields,
    ...pricingFields,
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
      status: Joi.string().valid('Active', 'Inactive'),
      ...addressFields,
      ...pricingFields,
    })
    .min(1),
};

module.exports = {
  createShop,
  updateShop,
};
