/**
 * Wings API - Poultry Logistics Management System
 * Main server file with Express and AWS Aurora PostgreSQL
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');
const { sequelize } = require('./models');
const errorHandler = require('./middleware/errorHandler');

// Load OpenAPI 3.0 specification for Swagger UI
const swaggerDocument = YAML.load('./openapi.yaml');

// Import API routes
const userRoutes = require('./routes/userRoutes');
const vehicleRoutes = require('./routes/vehicleRoutes');
const poultryFarmRoutes = require('./routes/poultryFarmRoutes');
const henTypeRoutes = require('./routes/henTypeRoutes');
const shopRoutes = require('./routes/shopRoutes');
const orderRoutes = require('./routes/orderRoutes');
const deliveryRoutes = require('./routes/deliveryRoutes');

// Initialize Express application
const app = express();
const PORT = process.env.PORT || 3000;

/**
 * ============================================
 * MIDDLEWARE CONFIGURATION
 * ============================================
 */

// Enable CORS for all routes
app.use(cors());

// Parse JSON request bodies
app.use(express.json());

// Parse URL-encoded request bodies
app.use(express.urlencoded({ extended: true }));

/**
 * ============================================
 * API ROUTES
 * ============================================
 */

// Health check and API information endpoint
app.get('/', (req, res) => {
    res.json({
        message: 'Wings API - Poultry Logistics Management System',
        version: '1.0.0',
        database: 'AWS Aurora PostgreSQL',
        documentation: '/api-docs',
        endpoints: {
            users: '/api/users',
            vehicles: '/api/vehicles',
            poultryFarms: '/api/poultry-farms',
            henTypes: '/api/hen-types',
            shops: '/api/shops',
            orders: '/api/orders',
            deliveries: '/api/deliveries',
        },
    });
});

// Swagger UI documentation endpoint
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument, {
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'Wings API Documentation',
}));

// API route handlers
app.use('/api/users', userRoutes);
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/poultry-farms', poultryFarmRoutes);
app.use('/api/hen-types', henTypeRoutes);
app.use('/api/shops', shopRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/deliveries', deliveryRoutes);

// Global error handling middleware (must be registered last)
app.use(errorHandler);

/**
 * ============================================
 * SERVER INITIALIZATION
 * ============================================
 */

/**
 * Start the Express server and connect to AWS Aurora PostgreSQL
 * Handles database authentication and model synchronization
 */
const startServer = async () => {
    try {
        // Verify AWS Aurora PostgreSQL connection
        await sequelize.authenticate();
        console.log('✓ AWS Aurora PostgreSQL connection established');

        // Sync Sequelize models with database schema
        // Note: In production, use migrations instead of sync
        const forceSync = process.env.DB_FORCE_SYNC === 'true';
        if (process.env.NODE_ENV !== 'production') {
            await sequelize.sync({ force: forceSync });
            console.log(`✓ Database synchronized ${forceSync ? '(force mode)' : ''}`);
        }

        // Start Express server
        app.listen(PORT, () => {
            console.log(`✓ Server running on port ${PORT}`);
            console.log(`✓ Environment: ${process.env.NODE_ENV || 'development'}`);
            console.log(`✓ API Documentation: http://localhost:${PORT}/api-docs`);
        });
    } catch (error) {
        console.error('✗ Unable to start server:', error.message);
        console.error('  Please check your database configuration and connection');
        process.exit(1);
    }
};

// Initialize server
startServer();

module.exports = app;
