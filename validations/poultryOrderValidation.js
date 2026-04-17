const Joi = require('joi');

const createPoultryOrder = {
  body: Joi.object().keys({
    poultryFarmId: Joi.number().integer().required(),
    poultryFarmName: Joi.string().required(),
    date: Joi.string().isoDate().allow(null),
    vehicleId: Joi.number().integer().allow(null),
    registrationNumber: Joi.string().allow('', null),
    driverId: Joi.number().integer().allow(null),
    driverName: Joi.string().allow('', null),
    henTypeId: Joi.number().integer().allow(null),
    henTypeName: Joi.string().allow('', null),
    birds: Joi.number().integer().required().min(1),
    totalWeight: Joi.number().min(0).required(),
    deliveredWeight: Joi.number().min(0).allow(null),
    averageBirdWeight: Joi.number().min(0).allow(null),
    tentativePrice: Joi.number().min(0).allow(null),
    tentativeAmount: Joi.number().min(0).allow(null),
    sinkagePercent: Joi.number().min(0).max(100).allow(null),
    sinkageAmount: Joi.number().min(0).allow(null),
    billingPrice: Joi.number().min(0).allow(null),
    billingAmount: Joi.number().min(0).allow(null),
    status: Joi.string()
      .valid('Ordered', 'In Transit', 'Delivered', 'Cancelled', 'Completed')
      .allow(null),
  }),
};

const updatePoultryOrder = {
  params: Joi.object().keys({
    id: Joi.number().integer().required(),
  }),
  body: Joi.object()
    .keys({
      poultryFarmId: Joi.number().integer(),
      poultryFarmName: Joi.string(),
      date: Joi.string().isoDate().allow(null),
      vehicleId: Joi.number().integer().allow(null),
      registrationNumber: Joi.string().allow('', null),
      driverId: Joi.number().integer().allow(null),
      driverName: Joi.string().allow('', null),
      henTypeId: Joi.number().integer().allow(null),
      henTypeName: Joi.string().allow('', null),
      birds: Joi.number().integer().min(1),
      totalWeight: Joi.number().min(0),
      deliveredWeight: Joi.number().min(0).allow(null),
      averageBirdWeight: Joi.number().min(0).allow(null),
      tentativePrice: Joi.number().min(0).allow(null),
      tentativeAmount: Joi.number().min(0).allow(null),
      sinkagePercent: Joi.number().min(0).max(100).allow(null),
      sinkageAmount: Joi.number().min(0).allow(null),
      billingPrice: Joi.number().min(0).allow(null),
      billingAmount: Joi.number().min(0).allow(null),
      status: Joi.string().valid('Ordered', 'In Transit', 'Delivered', 'Cancelled', 'Completed'),
    })
    .min(1),
};

module.exports = {
  createPoultryOrder,
  updatePoultryOrder,
};
