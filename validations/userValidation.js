const Joi = require('joi');

const createUser = {
  body: Joi.object().keys({
    username: Joi.string().required().min(3).max(30),
    firstName: Joi.string().required(),
    lastName: Joi.string().required(),
    email: Joi.string().required().email(),
    phone: Joi.string().required(),
    role: Joi.string().required().valid('admin', 'driver', 'manager', 'user'),
    status: Joi.string().valid('Active', 'Inactive'),
  }),
};

const updateUser = {
  params: Joi.object().keys({
    id: Joi.number().integer().required(),
  }),
  body: Joi.object()
    .keys({
      username: Joi.string().min(3).max(30),
      firstName: Joi.string(),
      lastName: Joi.string(),
      email: Joi.string().email(),
      phone: Joi.string(),
      role: Joi.string().valid('admin', 'driver', 'manager', 'user'),
      status: Joi.string().valid('Active', 'Inactive'),
    })
    .min(1),
};

module.exports = {
  createUser,
  updateUser,
};
