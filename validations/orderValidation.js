const Joi = require('joi');

const createOrder = {
  body: Joi.object().keys({
    // A shop order may draw from several poultry orders — one per hen type,
    // since a purchase carries a single type. The scalar form is still
    // accepted and is treated as the primary link.
    poultryOrderCode: Joi.string().allow('', null),
    poultryOrderCodes: Joi.array().items(Joi.string()).allow(null),
    shopCode: Joi.string().required(),
    shopName: Joi.string().required(),
    shopId: Joi.number().integer().allow(null),
    orderDate: Joi.string().isoDate().allow(null),
    assignedVehicleId: Joi.number().integer().allow(null),
    driverId: Joi.number().integer().allow(null),
    status: Joi.string().valid('Approve', 'Ordered', 'Delivered', 'Cancelled').allow(null),
    deliveredAt: Joi.string().isoDate().allow(null),
    amount: Joi.number().min(0).allow(null),
    orderDetails: Joi.array().items(
      // Either a bird count OR a weight is enough — not both required.
      Joi.object().keys({
        henType: Joi.string().required(),
        birdCount: Joi.number().integer().min(1),
        weightKg: Joi.number().min(0),
      }).or('birdCount', 'weightKg')
    ).allow(null),
    rateId: Joi.number().integer().allow(null),
    henTypeId: Joi.number().integer().allow(null),
    birdCount: Joi.number().integer().allow(null),
  }),
};

const updateOrder = {
  params: Joi.object().keys({
    id: Joi.string().guid({ version: ['uuidv4'] }).required(),
  }),
  body: Joi.object()
    .keys({
      // A shop order may draw from several poultry orders — one per hen type,
    // since a purchase carries a single type. The scalar form is still
    // accepted and is treated as the primary link.
    poultryOrderCode: Joi.string().allow('', null),
    poultryOrderCodes: Joi.array().items(Joi.string()).allow(null),
      shopCode: Joi.string(),
      shopName: Joi.string(),
      shopId: Joi.number().integer().allow(null),
      orderDate: Joi.string().isoDate().allow(null),
      assignedVehicleId: Joi.number().integer().allow(null),
      driverId: Joi.number().integer().allow(null),
      status: Joi.string().valid('Approve', 'Ordered', 'Delivered', 'Cancelled'),
      deliveredAt: Joi.string().isoDate().allow(null),
      amount: Joi.number().min(0).allow(null),
      orderDetails: Joi.array().items(
        // Either a bird count OR a weight is enough — not both required.
        Joi.object().keys({
          henType: Joi.string().required(),
          birdCount: Joi.number().integer().min(1),
          weightKg: Joi.number().min(0),
        }).or('birdCount', 'weightKg')
      ).allow(null),
      rateId: Joi.number().integer().allow(null),
      henTypeId: Joi.number().integer().allow(null),
      birdCount: Joi.number().integer().allow(null),
    })
    .min(1),
};

const approveOrder = {
  params: Joi.object().keys({
    id: Joi.string().guid({ version: ['uuidv4'] }).required(),
  }),
  body: Joi.object().keys({}).unknown(false).optional(),
};

module.exports = {
  createOrder,
  updateOrder,
  approveOrder,
};
