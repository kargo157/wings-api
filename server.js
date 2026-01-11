require('dotenv').config();
const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');
const { sequelize } = require('./models');
const errorHandler = require('./middleware/errorHandler');

// Load OpenAPI specification
const swaggerDocument = YAML.load('./openapi.yaml');

// Import routes
const userRoutes = require('./routes/userRoutes');
const vehicleRoutes = require('./routes/vehicleRoutes');
const poultryFarmRoutes = require('./routes/poultryFarmRoutes');
const henTypeRoutes = require('./routes/henTypeRoutes');
const shopRoutes = require('./routes/shopRoutes');
const orderRoutes = require('./routes/orderRoutes');
const deliveryRoutes = require('./routes/deliveryRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.get('/', (req, res) => {
    res.json({
        message: 'Wings API - Poultry Logistics Management System',
        version: '1.0.0',
        documentation: '/api-docs',
        endpoints: {
            users: '/api/users',
            vehicles: '/api/vehicles',
            poultryFarms: '/api/poultry-farms',
            henTypes: '/api/hen-types',
            shops: '/api/shops',
            orders: '/api/orders',
            deliveries: '/api/deliveries'
        }
    });
});

// Swagger UI
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument, {
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'Wings API Documentation'
}));

app.use('/api/users', userRoutes);
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/poultry-farms', poultryFarmRoutes);
app.use('/api/hen-types', henTypeRoutes);
app.use('/api/shops', shopRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/deliveries', deliveryRoutes);

// Error handling middleware (must be last)
app.use(errorHandler);

// Database sync and server start
const startServer = async () => {
    try {
        // Test database connection
        await sequelize.authenticate();
        console.log('✓ Database connection established successfully');

        // Sync models with database
        const forceSync = process.env.DB_FORCE_SYNC === 'true';
        await sequelize.sync({ force: forceSync });
        console.log(`✓ Database synchronized ${forceSync ? '(force mode)' : ''}`);

        // Start server
        app.listen(PORT, () => {
            console.log(`✓ Server running on port ${PORT}`);
            console.log(`✓ Environment: ${process.env.NODE_ENV || 'development'}`);
        });
    } catch (error) {
        console.error('✗ Unable to start server:', error);
        process.exit(1);
    }
};

startServer();

module.exports = app;
