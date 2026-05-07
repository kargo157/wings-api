console.log('[STARTUP] 1/6 Loading logger...');
const logger = require('./utils/logger');

console.log('[STARTUP] 2/6 Loading sequelize...');
const { sequelize } = require('./models');

console.log('[STARTUP] 3/6 Loading express app...');
const app = require('./app');

const PORT = process.env.PORT || 3000;

const startServer = async () => {
    try {
        console.log('[STARTUP] 4/6 Authenticating database...');
        await sequelize.authenticate();
        logger.info('✓ AWS Aurora PostgreSQL connection established');
        console.log('[STARTUP] 4/6 ✓ Database authenticated');

        const forceSync = process.env.DB_FORCE_SYNC === 'true';
        if (process.env.NODE_ENV !== 'production' && forceSync) {
            console.log('[STARTUP] 4.5/6 Force syncing database...');
            await sequelize.sync({ force: true });
            logger.info('✓ Database synchronized (force mode)');
            console.log('[STARTUP] 4.5/6 ✓ Force sync complete');
        }

        console.log('[STARTUP] 5/6 Starting HTTP server...');
        const server = app.listen(PORT, () => {
            console.log('[STARTUP] 6/6 ✓ Server listening!');
            logger.info(`✓ Server running on port ${PORT}`);
            logger.info(`✓ Environment: ${process.env.NODE_ENV || 'development'}`);
        });

        server.on('error', (err) => {
            console.error('[STARTUP] Server error:', err);
            logger.error('Server error:', err);
        });
    } catch (error) {
        console.error('[STARTUP] ✗ CRITICAL ERROR:', error);
        logger.error('✗ Unable to start server:', error);
        process.exit(1);
    }
};

console.log('[STARTUP] Starting server...');
startServer().catch(err => {
    console.error('[STARTUP] Unhandled promise rejection:', err);
    process.exit(1);
});

// Catch any unhandled rejections
process.on('unhandledRejection', (reason, promise) => {
    console.error('[STARTUP] Unhandled Rejection at:', promise, 'reason:', reason);
    logger.error('Unhandled rejection:', reason);
});

process.on('uncaughtException', (error) => {
    console.error('[STARTUP] Uncaught Exception:', error);
    logger.error('Uncaught exception:', error);
    process.exit(1);
});
