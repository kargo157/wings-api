const app = require('./app');
const { sequelize } = require('./models');
const logger = require('./utils/logger');

const PORT = process.env.PORT || 3000;

const startServer = async () => {
    try {
        await sequelize.authenticate();
        logger.info('✓ AWS Aurora PostgreSQL connection established');

        const forceSync = process.env.DB_FORCE_SYNC === 'true';
        if (process.env.NODE_ENV !== 'production' && forceSync) {
            await sequelize.sync({ force: true });
            logger.info('✓ Database synchronized (force mode)');
        }

        app.listen(PORT, () => {
            logger.info(`✓ Server running on port ${PORT}`);
            logger.info(`✓ Environment: ${process.env.NODE_ENV || 'development'}`);
        });
    } catch (error) {
        console.error('✗ Critical server error:', error);
        logger.error('✗ Unable to start server:', error);
        process.exit(1);
    }
};

startServer();
