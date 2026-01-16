const { User } = require('../models');
const catchAsync = require('../utils/catchAsync');
const ApiError = require('../utils/ApiError');

/**
 * Create a new user
 */
const createUser = catchAsync(async (req, res) => {
    const user = await User.create(req.body);
    res.status(201).json({
        success: true,
        data: user,
    });
});

/**
 * Get all users
 */
const getAllUsers = catchAsync(async (req, res) => {
    const users = await User.findAll();
    res.status(200).json({
        success: true,
        count: users.length,
        data: users,
    });
});

/**
 * Get user by ID
 */
const getUserById = catchAsync(async (req, res) => {
    const user = await User.findByPk(req.params.id);

    if (!user) {
        throw new ApiError(404, 'User not found');
    }

    res.status(200).json({
        success: true,
        data: user,
    });
});

/**
 * Update user
 */
const updateUser = catchAsync(async (req, res) => {
    const user = await User.findByPk(req.params.id);

    if (!user) {
        throw new ApiError(404, 'User not found');
    }

    await user.update(req.body);

    res.status(200).json({
        success: true,
        data: user,
    });
});

/**
 * Delete user (soft delete)
 */
const deleteUser = catchAsync(async (req, res) => {
    const user = await User.findByPk(req.params.id);

    if (!user) {
        throw new ApiError(404, 'User not found');
    }

    await user.destroy();

    res.status(200).json({
        success: true,
        message: 'User deleted successfully',
    });
});

module.exports = {
    createUser,
    getAllUsers,
    getUserById,
    updateUser,
    deleteUser,
};
