const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Collection = sequelize.define('Collection', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
    },

    // FK: which shop (denormalised for direct shop queries)
    shopId: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },

    // FK: the specific shop order this collection is for (optional - set when recording from delivery page)
    orderId: {
        type: DataTypes.UUID,
        allowNull: true,
    },

    // FK: the collection agent (user) who collected the payment
    collectedById: {
        type: DataTypes.INTEGER,
        allowNull: true,
    },

    // FK: vehicle whose driver made the payment (null when source = 'Shop')
    vehicleId: {
        type: DataTypes.INTEGER,
        allowNull: true,
    },

    // FK: the specific driver who made the payment (when source = 'Vehicle')
    driverId: {
        type: DataTypes.INTEGER,
        allowNull: true,
    },

    // Amount received in this specific transaction
    amountCollected: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0.00,
        validate: { min: 0 },
    },

    // How the payment was received
    paymentMode: {
        type: DataTypes.ENUM('Cash', 'UPI', 'Bank Transfer', 'Cheque', 'NEFT', 'RTGS', 'Other'),
        allowNull: false,
        defaultValue: 'Cash',
    },

    // Source of collection: directly from the Shop agent or from the Vehicle driver
    source: {
        type: DataTypes.ENUM('Shop', 'Vehicle'),
        allowNull: false,
        defaultValue: 'Shop',
    },

    // Workflow status
    status: {
        type: DataTypes.ENUM('Pending', 'Collected', 'Verified', 'Cancelled'),
        allowNull: false,
        defaultValue: 'Collected',
    },

    // When was the collection physically made
    collectedAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
    },

    // Optional notes / remarks
    notes: {
        type: DataTypes.TEXT,
        allowNull: true,
    },

    // Cheque no, UPI TXN ID, bank reference, etc.
    billNumber: {
        type: DataTypes.STRING(100),
        allowNull: true,
    },
}, {
    tableName: 'collections',
    timestamps: true,
});

module.exports = Collection;
