const Joi = require('joi');

const createDeliveryExpense = {
  body: Joi.object().keys({
    deliveryId: Joi.string().guid({ version: ['uuidv4'] }).allow(null),
    vehicleId: Joi.number().integer().allow(null),
    driverId: Joi.number().integer().allow(null),
    expenseType: Joi.string()
      .valid('Fuel', 'Toll', 'Parking', 'Maintenance', 'Food', 'Lodging', 'Fine', 'Other')
      .required(),
    amount: Joi.number().required().min(0.01),
    description: Joi.string().allow('', null),
    date: Joi.string().isoDate().allow(null),
    paymentMode: Joi.string()
      .valid('Cash', 'UPI', 'Bank Transfer', 'Card', 'Other')
      .allow(null),
    status: Joi.string().valid('Pending', 'Approved', 'Rejected', 'Reimbursed').allow(null),
    attachmentUrl: Joi.string().uri().allow('', null),
  }),
};

const updateDeliveryExpense = {
  params: Joi.object().keys({
    id: Joi.string().guid({ version: ['uuidv4'] }).required(),
  }),
  body: Joi.object()
    .keys({
      deliveryId: Joi.string().guid({ version: ['uuidv4'] }).allow(null),
      vehicleId: Joi.number().integer().allow(null),
      driverId: Joi.number().integer().allow(null),
      expenseType: Joi.string().valid('Fuel', 'Toll', 'Parking', 'Maintenance', 'Food', 'Lodging', 'Fine', 'Other'),
      amount: Joi.number().min(0.01),
      description: Joi.string().allow('', null),
      date: Joi.string().isoDate().allow(null),
      paymentMode: Joi.string().valid('Cash', 'UPI', 'Bank Transfer', 'Card', 'Other').allow(null),
      status: Joi.string().valid('Pending', 'Approved', 'Rejected', 'Reimbursed'),
      attachmentUrl: Joi.string().uri().allow('', null),
    })
    .min(1),
};

module.exports = {
  createDeliveryExpense,
  updateDeliveryExpense,
};
