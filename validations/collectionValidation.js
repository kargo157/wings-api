const Joi = require('joi');

const createCollection = {
  body: Joi.object().keys({
    shopId: Joi.number().required(),
    orderId: Joi.string().guid({ version: ['uuidv4'] }).allow(null),
    amountCollected: Joi.number().required().min(0.01),
    paymentMode: Joi.string().required().valid('Cash', 'UPI', 'Bank Transfer', 'Cheque', 'NEFT', 'RTGS', 'Other'),
    source: Joi.string().required().valid('Shop', 'Vehicle'),
    status: Joi.string().valid('Pending', 'Collected', 'Verified', 'Cancelled'),
    collectedById: Joi.number().integer(),
    vehicleId: Joi.number().integer().allow(null),
    driverId: Joi.number().integer().allow(null),
    notes: Joi.string().allow('', null),
    billNumber: Joi.string().allow('', null),
    collectedAt: Joi.string().isoDate().allow('', null),
  }),
};

const updateCollection = {
  params: Joi.object().keys({
    id: Joi.string().guid({ version: ['uuidv4'] }).required(),
  }),
  body: Joi.object()
    .keys({
      // A payment stays attached to the shop and order it was recorded against —
      // updateCollection never reassigns them. The edit form round-trips the
      // record it loaded, so accept both and drop them rather than rejecting an
      // otherwise valid edit.
      shopId: Joi.any().strip(),
      orderId: Joi.any().strip(),
      amountCollected: Joi.number().min(0),
      paymentMode: Joi.string().valid('Cash', 'UPI', 'Bank Transfer', 'Cheque', 'NEFT', 'RTGS', 'Other'),
      source: Joi.string().valid('Shop', 'Vehicle'),
      status: Joi.string().valid('Pending', 'Collected', 'Verified', 'Cancelled'),
      collectedById: Joi.number().integer(),
      vehicleId: Joi.number().integer().allow(null),
      driverId: Joi.number().integer().allow(null),
      notes: Joi.string().allow('', null),
      billNumber: Joi.string().allow('', null),
      collectedAt: Joi.string().isoDate().allow('', null),
    })
    .min(1),
};

const createDriverSettlement = {
  body: Joi.object().keys({
    driverId: Joi.number().integer().required(),
    amountSettled: Joi.number().required().min(0.01),
    settlementDate: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).allow('', null),
    notes: Joi.string().allow('', null),
  }),
};

module.exports = {
  createCollection,
  updateCollection,
  createDriverSettlement,
};
