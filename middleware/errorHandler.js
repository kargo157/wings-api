const { ValidationError, UniqueConstraintError, ForeignKeyConstraintError } = require('sequelize');

// Simple logger - replace with your actual logger (Winston, etc.) if available
const logger = {
    error: (message, meta) => {
        console.error(`[ERROR] ${message}`, meta || '');
    }
};

const errorHandler = (err, req, res, next) => {
    // Log error details
    logger.error('Error occurred', {
        method: req.method,
        url: req.url,
        error: err.message,
        stack: err.stack,
        body: req.body
    });

    // Sequelize Validation Error
    if (err instanceof ValidationError || err.name === 'SequelizeValidationError') {
        return res.status(400).json({
            success: false,
            error: 'Validation Error',
            message: 'One or more fields failed validation',
            details: err.errors.map(e => ({
                field: e.path,
                message: e.message,
                value: e.value
            }))
        });
    }

    // Sequelize Unique Constraint Error
    if (err instanceof UniqueConstraintError || err.name === 'SequelizeUniqueConstraintError') {
        return res.status(409).json({
            success: false,
            error: 'Duplicate Entry',
            message: 'A record with this value already exists',
            details: err.errors.map(e => ({
                field: e.path,
                message: `${e.path} already exists`,
                value: e.value
            }))
        });
    }

    // Sequelize Foreign Key Constraint Error
    if (err instanceof ForeignKeyConstraintError || err.name === 'SequelizeForeignKeyConstraintError') {
        return res.status(400).json({
            success: false,
            error: 'Foreign Key Constraint Error',
            message: 'Referenced record does not exist or constraint violated',
            details: {
                table: err.table,
                constraint: err.index
            }
        });
    }

    // Sequelize Database Error
    if (err.name === 'SequelizeDatabaseError') {
        logger.error('Database error', {
            sql: err.sql,
            parameters: err.parameters
        });

        return res.status(500).json({
            success: false,
            error: 'Database Error',
            message: process.env.NODE_ENV === 'development'
                ? err.message
                : 'A database error occurred',
            ...(process.env.NODE_ENV === 'development' && {
                sql: err.sql,
                parameters: err.parameters
            })
        });
    }

    // Sequelize Connection Error
    if (err.name === 'SequelizeConnectionError' ||
        err.name === 'SequelizeConnectionRefusedError' ||
        err.name === 'SequelizeConnectionTimedOutError') {
        logger.error('Database connection error', { error: err.message });

        return res.status(503).json({
            success: false,
            error: 'Database Connection Error',
            message: 'Unable to connect to database. Please try again later.'
        });
    }

    // Sequelize Timeout Error
    if (err.name === 'SequelizeTimeoutError') {
        return res.status(504).json({
            success: false,
            error: 'Query Timeout',
            message: 'The database query took too long to execute'
        });
    }

    // Sequelize Access Denied Error
    if (err.name === 'SequelizeAccessDeniedError') {
        logger.error('Database access denied', { error: err.message });

        return res.status(403).json({
            success: false,
            error: 'Access Denied',
            message: 'Database access denied'
        });
    }

    // Sequelize Host Not Found Error
    if (err.name === 'SequelizeHostNotFoundError') {
        logger.error('Database host not found', { error: err.message });

        return res.status(503).json({
            success: false,
            error: 'Database Host Not Found',
            message: 'Unable to locate database server'
        });
    }

    // PostgreSQL-specific errors
    if (err.parent && err.parent.code) {
        const pgErrorCode = err.parent.code;

        // Unique violation (23505)
        if (pgErrorCode === '23505') {
            return res.status(409).json({
                success: false,
                error: 'Unique Constraint Violation',
                message: 'A record with this value already exists'
            });
        }

        // Foreign key violation (23503)
        if (pgErrorCode === '23503') {
            return res.status(400).json({
                success: false,
                error: 'Foreign Key Violation',
                message: 'Referenced record does not exist'
            });
        }

        // Not null violation (23502)
        if (pgErrorCode === '23502') {
            return res.status(400).json({
                success: false,
                error: 'Required Field Missing',
                message: 'A required field is missing'
            });
        }
    }

    // Application-level errors
    if (err.statusCode) {
        return res.status(err.statusCode).json({
            success: false,
            error: err.name || 'Application Error',
            message: err.message
        });
    }

    // Default error
    res.status(500).json({
        success: false,
        error: 'Internal Server Error',
        message: process.env.NODE_ENV === 'development'
            ? err.message
            : 'An unexpected error occurred',
        ...(process.env.NODE_ENV === 'development' && {
            stack: err.stack
        })
    });
};

module.exports = errorHandler;
