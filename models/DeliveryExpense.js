const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const DeliveryExpense = sequelize.define('DeliveryExpense', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        allowNull: false,
    },

    // FK + denormalized code (matches existing ShopOrder pattern)
    poultryOrderId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'poultry_orders',
            key: 'id',
        },
    },
    poultryOrderCode: {
        type: DataTypes.STRING,
        allowNull: false,
    },

    // Denormalized context fields (for fast reads without joins)
    driverName: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    driverId: {
        type: DataTypes.INTEGER,
        allowNull: true,
    },
    vehicleId: {
        type: DataTypes.INTEGER,
        allowNull: true,
    },
    registrationNumber: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    expenseDate: {
        type: DataTypes.DATEONLY,
        allowNull: false,
        defaultValue: DataTypes.NOW,
    },

    // Expense fields
    tiffin: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0.00,
        validate: { min: 0 },
    },
    lunch: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0.00,
        validate: { min: 0 },
    },
    dinner: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0.00,
        validate: { min: 0 },
    },
    tea: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0.00,
        validate: { min: 0 },
    },
    fine: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0.00,
        validate: { min: 0 },
    },
    extraCharges: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0.00,
        validate: { min: 0 },
    },

    // KM Tracking
    startKm: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        validate: { min: 0 },
    },
    endKm: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        validate: { min: 0 },
    },

    // Virtual: auto-calculated, read-only
    kmDifference: {
        type: DataTypes.VIRTUAL,
        get() {
            const start = parseFloat(this.getDataValue('startKm'));
            const end = parseFloat(this.getDataValue('endKm'));
            if (!isNaN(start) && !isNaN(end)) {
                return Math.max(0, end - start).toFixed(2);
            }
            return null;
        },
    },

    // Total expense: virtual sum
    totalExpense: {
        type: DataTypes.VIRTUAL,
        get() {
            const fields = ['tiffin', 'lunch', 'dinner', 'tea', 'fine', 'extraCharges'];
            const total = fields.reduce((sum, f) => {
                return sum + (parseFloat(this.getDataValue(f)) || 0);
            }, 0);
            return total.toFixed(2);
        },
    },

    notes: {
        type: DataTypes.TEXT,
        allowNull: true,
    },
}, {
    tableName: 'delivery_expenses',
    timestamps: true,
    validate: {
        endKmMustBeGteStartKm() {
            if (parseFloat(this.endKm) < parseFloat(this.startKm)) {
                throw new Error('End KM must be greater than or equal to Start KM');
            }
        },
    },
});

module.exports = DeliveryExpense;
