const logger = require('../utils/logger');

const apiMonitor = (req, res, next) => {
    const start = Date.now();

    res.on('finish', () => {
        const duration = Date.now() - start;
        const statusCode = res.statusCode;
        const method = req.method;
        const url = req.url;
        const isError = statusCode >= 400;

        const logData = {
            method,
            url,
            statusCode,
            duration: `${duration}ms`,
            ip: req.ip,
        };

        if (statusCode >= 500) {
            logger.error(`[${statusCode}] ${method} ${url}`, logData);
        } else if (statusCode >= 400) {
            logger.warn(`[${statusCode}] ${method} ${url}`, logData);
        } else {
            logger.info(`[${statusCode}] ${method} ${url}`, logData);
        }
    });

    next();
};

module.exports = apiMonitor;
