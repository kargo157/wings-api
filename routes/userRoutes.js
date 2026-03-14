const express = require('express');
const {
    createUser,
    getAllUsers,
    getUserById,
    updateUser,
    deleteUser,
} = require('../controllers/userController');

const validate = require('../middleware/validate');
const userValidation = require('../validations/userValidation');

const router = express.Router();

router.post('/', validate(userValidation.createUser), createUser);
router.get('/', getAllUsers);
router.get('/:id', validate({ params: userValidation.updateUser.params }), getUserById);
router.put('/:id', validate(userValidation.updateUser), updateUser);
router.delete('/:id', validate({ params: userValidation.updateUser.params }), deleteUser);

module.exports = router;
