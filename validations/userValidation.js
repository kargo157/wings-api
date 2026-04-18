const Joi = require('joi');

const createUser = {
  body: Joi.object().keys({
    firstName: Joi.string().required(),
    lastName: Joi.string().required(),
    email: Joi.string().required().email(),
    phone: Joi.string().required(),
    role: Joi.string().required().valid('admin', 'owner', 'driver', 'shop', 'collection', 'manager'),
    status: Joi.string().valid('Active', 'Inactive'),
  }),
};

const updateUser = {
  params: Joi.object().keys({
    id: Joi.number().integer().required(),
  }),
  body: Joi.object()
    .keys({
      firstName: Joi.string(),
      lastName: Joi.string(),
      email: Joi.string().email(),
      phone: Joi.string(),
      role: Joi.string().valid('admin', 'owner', 'driver', 'shop', 'collection', 'manager'),
      status: Joi.string().valid('Active', 'Inactive'),
    })
    .min(1),
};

module.exports = {
  createUser,
  updateUser,
};
