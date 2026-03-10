const Joi = require('joi');

const createVehicle = {
  body: Joi.object().keys({
    registrationNumber: Joi.string().required(),
    vehicleType: Joi.string().required().valid('truck', 'van', 'pickup'),
    make: Joi.string().allow('', null),
    model: Joi.string().allow('', null),
    year: Joi.number().integer().min(1900).max(new Date().getFullYear() + 1),
    henCapacity: Joi.number().integer().min(0),
    status: Joi.string().valid('Active', 'Inactive', 'Maintenance'),
  }),
};

const updateVehicle = {
  params: Joi.object().keys({
    id: Joi.number().integer().required(),
  }),
  body: Joi.object()
    .keys({
      registrationNumber: Joi.string(),
      vehicleType: Joi.string().valid('truck', 'van', 'pickup'),
      make: Joi.string().allow('', null),
      model: Joi.string().allow('', null),
      year: Joi.number().integer().min(1900).max(new Date().getFullYear() + 1),
      henCapacity: Joi.number().integer().min(0),
      status: Joi.string().valid('Active', 'Inactive', 'Maintenance'),
    })
    .min(1),
};

module.exports = {
  createVehicle,
  updateVehicle,
};
