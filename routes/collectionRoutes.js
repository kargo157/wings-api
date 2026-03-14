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
router.post('/', validate(collectionValidation.createCollection), createCollection);

// Update or cancel a specific collection record
router.put('/:id', validate(collectionValidation.updateCollection), updateCollection);
router.delete('/:id', validate({ params: collectionValidation.updateCollection.params }), cancelCollection);

module.exports = router;
