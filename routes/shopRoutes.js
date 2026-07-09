const express = require('express');
const {
    createShop,
    getAllShops,
    getShopById,
    updateShop,
    deleteShop,
    getShopLedger,
} = require('../controllers/shopController');

const validate = require('../middleware/validate');
const shopValidation = require('../validations/shopValidation');

const router = express.Router();

router.post('/', validate(shopValidation.createShop), createShop);
router.get('/', getAllShops);
router.get('/:id/ledger', validate({ params: shopValidation.updateShop.params }), getShopLedger);
router.get('/:id', validate({ params: shopValidation.updateShop.params }), getShopById);
router.put('/:id', validate(shopValidation.updateShop), updateShop);
router.delete('/:id', validate({ params: shopValidation.updateShop.params }), deleteShop);

module.exports = router;
