const express = require('express');
const validate = require('../middleware/validate');
const collectionValidation = require('../validations/collectionValidation');
const {
    getAllCollections,
    getCollectionsByShop,
    getCollectionsByVehicle,
    getCollectionsByOrder,
    createCollection,
    updateCollection,
    cancelCollection,
    getAging,
    getDriverSettlements,
    createDriverSettlement,
} = require('../controllers/collectionController');

const router = express.Router();

// Overview - all shop orders with collection summary
router.get('/', getAllCollections);

// Grouped views
router.get('/by-shop', getCollectionsByShop);
router.get('/by-vehicle', getCollectionsByVehicle);

// Receivables aging per shop
router.get('/aging', getAging);

// Driver day-end cash settlement
router.get('/driver-settlement', getDriverSettlements);
router.post('/driver-settlement', validate(collectionValidation.createDriverSettlement), createDriverSettlement);

// Collections for a specific order
router.get('/order/:orderId', getCollectionsByOrder);

// Create a new collection record (supports partial payments)
router.post('/', validate(collectionValidation.createCollection), createCollection);

// Update or cancel a specific collection record
router.put('/:id', validate(collectionValidation.updateCollection), updateCollection);
router.delete('/:id', validate({ params: collectionValidation.updateCollection.params }), cancelCollection);

module.exports = router;
