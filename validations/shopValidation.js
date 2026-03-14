const Joi = require('joi');

const createShop = {
  body: Joi.object().keys({
    code: Joi.string().required(),
    name: Joi.string().required(),
    owner: Joi.string().allow('', null),
    status: Joi.string().valid('Active', 'Inactive'),

    // Address fields
    zone: Joi.string().allow('', null),
    city: Joi.string().allow('', null),
    district: Joi.string().allow('', null),
    state: Joi.string().allow('', null),
    pin_code: Joi.string().allow('', null),
    country: Joi.string().allow('', null),

    // Pricing fields
    discountPrice: Joi.number().min(0),
    additionalPrice: Joi.number().min(0),
    choosePrice: Joi.string().valid('CTBTA', 'CPWA').allow('', null),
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

      // Address fields
      zone: Joi.string().allow('', null),
      city: Joi.string().allow('', null),
      district: Joi.string().allow('', null),
      state: Joi.string().allow('', null),
      pin_code: Joi.string().allow('', null),
      country: Joi.string().allow('', null),

      // Pricing fields
      discountPrice: Joi.number().min(0),
      additionalPrice: Joi.number().min(0),
      choosePrice: Joi.string().valid('CTBTA', 'CPWA').allow('', null),
    })
    .min(1),
};

module.exports = {
  createShop,
  updateShop,
};
