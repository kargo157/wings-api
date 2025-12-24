const express = require('express');
const router = express.Router();
const henTypeController = require('../controllers/henTypeController');

router.post('/', henTypeController.createHenType);
router.get('/', henTypeController.getAllHenTypes);
router.get('/:id', henTypeController.getHenTypeById);
router.put('/:id', henTypeController.updateHenType);
router.delete('/:id', henTypeController.deleteHenType);

module.exports = router;
