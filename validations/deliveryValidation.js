const Joi = require('joi');

const createDelivery = {
  body: Joi.object().keys({
    orderId: Joi.string().guid({ version: ['uuidv4'] }).allow(null),
    henDeliveries: Joi.array()
      .items(
        Joi.object().keys({
          henType: Joi.string().required(),
          quantity: Joi.number().integer().required().min(1),
          totalWeightKg: Joi.number().min(0).required(),
        })
      )
      .allow(null),
    deliveryDate: Joi.string().isoDate().allow(null),
    status: Joi.string().valid('Pending', 'In Transit', 'Out For Delivery', 'Delivered', 'Cancelled').allow(null),
    vehicleId: Joi.number().integer().allow(null),
    driverId: Joi.number().integer().allow(null),
    notes: Joi.string().allow('', null),
  }),
};

const updateDelivery = {
  params: Joi.object().keys({
    id: Joi.string().guid({ version: ['uuidv4'] }).required(),
  }),
  body: Joi.object()
    .keys({
      orderId: Joi.string().guid({ version: ['uuidv4'] }).allow(null),
      henDeliveries: Joi.array()
        .items(
          Joi.object().keys({
            henType: Joi.string().required(),
            quantity: Joi.number().integer().required().min(1),
            totalWeightKg: Joi.number().min(0).required(),
          })
        )
        .allow(null),
      deliveryDate: Joi.string().isoDate().allow(null),
      status: Joi.string().valid('Pending', 'In Transit', 'Out For Delivery', 'Delivered', 'Cancelled'),
      vehicleId: Joi.number().integer().allow(null),
      driverId: Joi.number().integer().allow(null),
      notes: Joi.string().allow('', null),
    })
    .min(1),
};

module.exports = {
  createDelivery,
  updateDelivery,
};
