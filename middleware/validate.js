const Joi = require('joi');
const ApiError = require('../utils/ApiError');

const validate = (schema) => (req, res, next) => {
    const validSchema = {};
    ['params', 'query', 'body'].forEach((key) => {
        if (schema[key]) {
            validSchema[key] = schema[key];
        }
    });

    const object = {};
    Object.keys(validSchema).forEach((key) => {
        object[key] = req[key];
    });

    const { value, error } = Joi.compile(validSchema)
        .prefs({ errors: { label: 'key' }, abortEarly: false })
        .validate(object);

    if (error) {
        const errorMessage = error.details.map((details) => details.message).join(', ');
        return next(new ApiError(400, errorMessage));
    }
    
    // Assign validated values back to the request object
    Object.keys(value).forEach((key) => {
        req[key] = value[key];
    });
    
    return next();
};

module.exports = validate;
