require('dotenv').config();
const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');
const path = require('path');
const morgan = require('morgan');
const errorHandler = require('./middleware/errorHandler');
const ApiError = require('./utils/ApiError');
const logger = require('./utils/logger');

// Import routes
const userRoutes = require('./routes/userRoutes');
const vehicleRoutes = require('./routes/vehicleRoutes');
const poultryFarmRoutes = require('./routes/poultryFarmRoutes');
const henTypeRoutes = require('./routes/henTypeRoutes');
const shopRoutes = require('./routes/shopRoutes');
const orderRoutes = require('./routes/orderRoutes');
const deliveryRoutes = require('./routes/deliveryRoutes');
const poultryOrderRoutes = require('./routes/poultryOrderRoutes');
const deliveryRouteRoutes = require('./routes/deliveryRouteRoutes');
const collectionRoutes = require('./routes/collectionRoutes');
const deliveryExpenseRoutes = require('./routes/deliveryExpenseRoutes');
const poultryStatsRoutes = require('./routes/poultryStatsRoutes');
const rateRoutes = require('./routes/rateRoutes');


const app = express();

// Load Swagger Doc
const swaggerDocument = YAML.load(path.join(__dirname, 'openapi.yaml'));

// Middlewares
app.use(morgan('combined', { stream: logger.stream }));
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.get('/', (req, res) => {
    res.json({
        message: 'Wings API - Poultry Logistics Management System',
        version: '1.0.0',
        documentation: '/api-docs',
    });
});

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument, {
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'Wings API Documentation',
}));

app.use('/api/users', userRoutes);
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/poultry-farms', poultryFarmRoutes);
app.use('/api/hen-types', henTypeRoutes);
app.use('/api/shops', shopRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/deliveries', deliveryRoutes);
app.use('/api/poultry-orders', poultryOrderRoutes);
app.use('/api/delivery-routes', deliveryRouteRoutes);
app.use('/api/collections', collectionRoutes);
app.use('/api/delivery-expenses', deliveryExpenseRoutes);
app.use('/api/poultry-stats', poultryStatsRoutes);
app.use('/api/rates', rateRoutes);


// send back a 404 error for any unknown api request
app.use((req, res, next) => {
    next(new ApiError(404, 'Not found'));
});

// Global Error Handler
app.use(errorHandler);

module.exports = app;
