const winston = require('winston');
const path = require('path');
const fs = require('fs');

// Ensure logs directory exists
const logsDir = path.join(__dirname, '..', 'logs');
if (!fs.existsSync(logsDir)) {
    fs.mkdirSync(logsDir);
}

const SENSITIVE_FIELDS = ['password', 'token', 'apiKey', 'secret', 'creditCard', 'cvv'];

const redact = (obj) => {
    if (!obj || typeof obj !== 'object') return obj;
    const redacted = Array.isArray(obj) ? [...obj] : { ...obj };
    
    for (const key in redacted) {
        if (SENSITIVE_FIELDS.some(field => key.toLowerCase().includes(field.toLowerCase()))) {
            redacted[key] = '[REDACTED]';
        } else if (typeof redacted[key] === 'object') {
            redacted[key] = redact(redacted[key]);
        }
    }
    return redacted;
};

/**
 * Custom log format
 */
const customFormat = winston.format.combine(
    winston.format.timestamp({
        format: 'YYYY-MM-DD HH:mm:ss',
    }),
    winston.format.errors({ stack: true }),
    winston.format.splat(),
    winston.format.printf(({
        timestamp,
        level,
        message,
        ...metadata
    }) => {
        let msg = `${timestamp} [${level.toUpperCase()}]: ${message}`;

        // Add metadata if present (redacted)
        if (Object.keys(metadata).length > 0) {
            msg += ` ${JSON.stringify(redact(metadata))}`;
        }

        return msg;
    }),
);

/**
 * Winston Logger Configuration
 */
const logger = winston.createLogger({
    level: process.env.LOG_LEVEL || 'info',
    format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.errors({ stack: true }),
        winston.format.splat(),
        winston.format.json(),
    ),
    defaultMeta: {
        service: 'wings-api',
        environment: process.env.NODE_ENV || 'development',
    },
    transports: [
        // Console output
        new winston.transports.Console({
            format: winston.format.combine(
                winston.format.colorize(),
                customFormat,
            ),
        }),

        // All logs
        new winston.transports.File({
            filename: path.join(logsDir, 'combined.log'),
            maxsize: 5242880, // 5MB
            maxFiles: 5,
        }),

        // Error logs
        new winston.transports.File({
            filename: path.join(logsDir, 'error.log'),
            level: 'error',
            maxsize: 5242880,
            maxFiles: 5,
        }),

        // Database logs
        new winston.transports.File({
            filename: path.join(logsDir, 'database.log'),
            level: 'debug',
            maxsize: 5242880,
            maxFiles: 5,
        }),
    ],

    // Handle exceptions
    exceptionHandlers: [
        new winston.transports.File({
            filename: path.join(logsDir, 'exceptions.log'),
        }),
    ],

    // Handle rejections
    rejectionHandlers: [
        new winston.transports.File({
            filename: path.join(logsDir, 'rejections.log'),
        }),
    ],
});

/**
 * Stream for Morgan (HTTP request logging)
 */
logger.stream = {
    write: (message) => {
        logger.info(message.trim());
    },
};

/**
 * Log database queries
 */
logger.query = (sql, timing) => {
    if (process.env.DB_LOGGING === 'true') {
        logger.debug('Database Query', {
            sql: sql.substring(0, 200), // Truncate long queries
            timing: `${timing}ms`,
        });

        // Warn about slow queries
        if (timing > 1000) {
            logger.warn('Slow Query Detected', {
                sql: sql.substring(0, 200),
                timing: `${timing}ms`,
            });
        }
    }
};

module.exports = logger;
