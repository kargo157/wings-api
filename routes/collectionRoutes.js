const express = require('express');
const {
    getAllCollections,
    getCollectionsByShop,
    getCollectionsByVehicle,
    getCollectionsByOrder,
    createCollection,
    updateCollection,
    cancelCollection,
} = require('../controllers/collectionController');

const router = express.Router();

// Overview - all shop orders with collection summary
router.get('/', getAllCollections);

// Grouped views
router.get('/by-shop', getCollectionsByShop);
router.get('/by-vehicle', getCollectionsByVehicle);

// Collections for a specific order
router.get('/order/:orderId', getCollectionsByOrder);

// Create a new collection record (supports partial payments)
router.post('/', createCollection);

// Update or cancel a specific collection record
router.put('/:id', updateCollection);
router.delete('/:id', cancelCollection);

module.exports = router;
