const Joi = require('joi');

const maintenanceRecord = Joi.object().keys({
  date: Joi.date().iso().required(),
  price: Joi.number().min(0).required(),
  details: Joi.string().allow('', null).optional(), // Details are optional
});

const dieselRecord = Joi.object().keys({
  date: Joi.date().iso().required(),
  amount: Joi.number().min(0).required(),
  amountPerLiter: Joi.number().min(0).precision(2).allow(null).optional(),
  vehicleKM: Joi.number().min(0).precision(2).allow(null).optional(),
});

const permitByStateRecord = Joi.object().pattern(
  Joi.string(),
  Joi.string() // State code to date string mapping (e.g., "AP": "05/Jan/26")
);

const createVehicle = {
  body: Joi.object().keys({
    registrationNumber: Joi.string().required(),
    vehicleType: Joi.string().required().valid('truck', 'van', 'pickup'),
    make: Joi.string().allow('', null),
    purchaseYear: Joi.number().integer().min(1900).max(new Date().getFullYear() + 1),
    henCapacity: Joi.number().integer().min(0),
    status: Joi.string().valid('Active', 'Inactive', 'Maintenance'),
    maintenance: Joi.array().items(maintenanceRecord).default([]),
    serviceDate: Joi.date().iso().allow(null),
    insuranceDate: Joi.date().iso().allow(null),
    fcDueDate: Joi.date().iso().allow(null),
    taxDate: Joi.date().iso().allow(null),
    permitDate: Joi.date().iso().allow(null),
    pollutionDate: Joi.date().iso().allow(null),
    permitByState: permitByStateRecord.allow(null),
    diesel: Joi.array().items(dieselRecord).default([]),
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
      purchaseYear: Joi.number().integer().min(1900).max(new Date().getFullYear() + 1),
      henCapacity: Joi.number().integer().min(0),
      status: Joi.string().valid('Active', 'Inactive', 'Maintenance'),
      maintenance: Joi.array().items(maintenanceRecord),
      serviceDate: Joi.date().iso().allow(null),
      insuranceDate: Joi.date().iso().allow(null),
      fcDueDate: Joi.date().iso().allow(null),
      taxDate: Joi.date().iso().allow(null),
      permitDate: Joi.date().iso().allow(null),
      pollutionDate: Joi.date().iso().allow(null),
      permitByState: permitByStateRecord.allow(null),
      diesel: Joi.array().items(dieselRecord),
    })
    .min(1),
};

module.exports = {
  createVehicle,
  updateVehicle,
};
