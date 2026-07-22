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
  // Any rate name is valid here (VENCOB, CTBTA, CPWA, Billing Price, or a
  // custom rate name from the registry), so don't restrict to a fixed list.
  choosePrice: Joi.string().allow('', null),
  phone: Joi.string().max(20).allow('', null),
  openingBalance: Joi.number(),
  creditLimit: Joi.number().min(0).allow(null),
};

// A shop's price adjustment is either a discount OR an additional charge,
// never both at once.
const eitherDiscountOrAdditional = (value, helpers) => {
  const discount = Number(value.discountPrice) || 0;
  const additional = Number(value.additionalPrice) || 0;
  if (discount > 0 && additional > 0) {
    return helpers.message('A shop can have either a discount price or an additional price, not both');
  }
  return value;
};

const createShop = {
  body: Joi.object()
    .keys({
      // blank/omitted → auto-generated (SH001, SH002, ...)
      code: Joi.string().allow('', null),
      name: Joi.string().required(),
      owner: Joi.string().allow('', null),
      status: Joi.string().valid('Active', 'Inactive'),
      ...addressFields,
      ...pricingFields,
    })
    .custom(eitherDiscountOrAdditional, 'either discount or additional price'),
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
    .min(1)
    .custom(eitherDiscountOrAdditional, 'either discount or additional price'),
};

module.exports = {
  createShop,
  updateShop,
};
