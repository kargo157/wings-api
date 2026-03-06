const {
    ValidationError,
    UniqueConstraintError,
    ForeignKeyConstraintError,
} = require('sequelize');
const logger = require('../utils/logger');

/**
 * Global error handling middleware
 */
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
    let { statusCode, message } = err;

    if (process.env.NODE_ENV === 'production' && !err.isOperational) {
        statusCode = 500;
        message = 'Internal Server Error';
    }

    res.locals.errorMessage = err.message;

    const response = {
        success: false,
        error: err.name || 'Error',
        message,
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    };

    // Log error details
    if (statusCode >= 500 || !err.isOperational) {
        logger.error('Error occurred', {
            method: req.method,
            url: req.url,
            message,
            stack: err.stack,
            body: req.body,
        });
    } else {
        logger.warn('Client error', {
            method: req.method,
            url: req.url,
            statusCode,
            message,
        });
    }

    // Handle Specific Sequelize Errors - Specific types first
    if (err instanceof UniqueConstraintError || err.name === 'SequelizeUniqueConstraintError') {
        return res.status(409).json({
            success: false,
            error: 'Duplicate Entry',
            message: 'A record with this value already exists',
            details: err.errors.map((e) => ({
                field: e.path,
                message: `${e.path} already exists`,
            })),
        });
    }

    if (err instanceof ValidationError || err.name === 'SequelizeValidationError') {
        return res.status(400).json({
            success: false,
            error: 'Validation Error',
            message: 'One or more fields failed validation',
            details: err.errors.map((e) => ({
                field: e.path,
                message: e.message,
            })),
        });
    }

    if (err instanceof ForeignKeyConstraintError || err.name === 'SequelizeForeignKeyConstraintError') {
        return res.status(400).json({
            success: false,
            error: 'Foreign Key Constraint Error',
            message: 'Referenced record does not exist or constraint violated',
            details: {
                table: err.table,
                constraint: err.index,
            },
        });
    }

    // Handle database-specific errors (PostgreSQL)
    if (err.parent && err.parent.code) {
        const pgErrorCode = err.parent.code;

        if (pgErrorCode === '23505') {
            return res.status(409).json({
                success: false,
                error: 'Unique Constraint Violation',
                message: 'A record with this value already exists',
            });
        }

        if (pgErrorCode === '23503') {
            return res.status(400).json({
                success: false,
                error: 'Foreign Key Violation',
                message: 'Referenced record does not exist',
            });
        }

        if (pgErrorCode === '23502') {
            return res.status(400).json({
                success: false,
                error: 'Required Field Missing',
                message: 'A required field is missing',
            });
        }
    }

    res.status(statusCode || 500).json(response);
};

module.exports = errorHandler;
