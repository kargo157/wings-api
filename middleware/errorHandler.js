const { ValidationError, UniqueConstraintError, ForeignKeyConstraintError } = require('sequelize');

const errorHandler = (err, req, res, next) => {
    console.error('Error:', err);

    // Sequelize Validation Error
    if (err instanceof ValidationError) {
        const errors = err.errors.map(e => ({
            field: e.path,
            message: e.message
        }));

        return res.status(400).json({
            success: false,
            message: 'Validation error',
            errors
        });
    }

    // Unique Constraint Error
    if (err instanceof UniqueConstraintError) {
        const errors = err.errors.map(e => ({
            field: e.path,
            message: `${e.path} must be unique`
        }));

        return res.status(400).json({
            success: false,
            message: 'Duplicate value error',
            errors
        });
    }

    // Foreign Key Constraint Error
    if (err instanceof ForeignKeyConstraintError) {
        return res.status(400).json({
            success: false,
            message: 'Invalid reference to related entity'
        });
    }

    // Default server error
    res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
};

module.exports = errorHandler;
