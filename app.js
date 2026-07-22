require('dotenv').config();
const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');
const path = require('path');
const morgan = require('morgan');
const errorHandler = require('./middleware/errorHandler');
const apiMonitor = require('./middleware/apiMonitor');
const ApiError = require('./utils/ApiError');
const logger = require('./utils/logger');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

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
const rateNameRoutes = require('./routes/rateNameRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const zoneRoutes = require('./routes/zoneRoutes');


const app = express();

// Lazy-load Swagger Doc (loaded only when /api-docs is first accessed)
let swaggerDocument = null;
const loadSwagger = () => {
    if (!swaggerDocument) {
        swaggerDocument = YAML.load(path.join(__dirname, 'openapi.yaml'));
    }
    return swaggerDocument;
};

// Middlewares
app.use(helmet());
app.use(morgan('combined', { stream: logger.stream }));
app.use(apiMonitor);

// Rate limiting (enforced only in production; NODE_ENV is often unset locally)
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per windowMs
    // Keep the JSON error contract even when rate-limited
    message: {
        success: false,
        error: 'TooManyRequests',
        message: 'Too many requests from this IP, please try again after 15 minutes',
    },
    skip: (req) => process.env.NODE_ENV !== 'production'
});
app.use('/api/', limiter);

// Configured CORS
const corsOptions = {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
    optionsSuccessStatus: 204
};
app.use(cors(corsOptions));

app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// Routes
app.get('/', (req, res) => {
    res.json({
        message: 'Wings API - Poultry Logistics Management System',
        version: '1.0.0',
        documentation: '/api-docs',
    });
});

app.use('/api-docs', swaggerUi.serve, (req, res, next) => {
    swaggerUi.setup(loadSwagger(), {
        customCss: '.swagger-ui .topbar { display: none }',
        customSiteTitle: 'Wings API Documentation',
    })(req, res, next);
});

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
app.use('/api/rate-names', rateNameRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/zones', zoneRoutes);


// send back a 404 error for any unknown api request
app.use((req, res, next) => {
    next(new ApiError(404, 'Not found'));
});

// Global Error Handler
app.use(errorHandler);

module.exports = app;
