const Joi = require('joi');

// Matches the DeliveryExpense model / controller: one record per poultry
// order with per-meal amounts and start/end odometer readings.
const expenseAmounts = {
    tiffin: Joi.number().min(0),
    lunch: Joi.number().min(0),
    dinner: Joi.number().min(0),
    tea: Joi.number().min(0),
    fine: Joi.number().min(0),
    extraCharges: Joi.number().min(0),
};

const createDeliveryExpense = {
    body: Joi.object().keys({
        poultryOrderId: Joi.number().integer().required(),
        ...expenseAmounts,
        startKm: Joi.number().min(0).required(),
        endKm: Joi.number().min(0).required(),
        expenseDate: Joi.string().isoDate().allow(null),
        notes: Joi.string().allow('', null),
    }),
};

const updateDeliveryExpense = {
    params: Joi.object().keys({
        id: Joi.string().guid({ version: ['uuidv4'] }).required(),
    }),
    body: Joi.object()
        .keys({
            ...expenseAmounts,
            startKm: Joi.number().min(0),
            endKm: Joi.number().min(0),
            expenseDate: Joi.string().isoDate().allow(null),
            notes: Joi.string().allow('', null),
        })
        .min(1),
};

module.exports = {
    createDeliveryExpense,
    updateDeliveryExpense,
};
