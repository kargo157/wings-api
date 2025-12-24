const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Vehicle = sequelize.define('Vehicle', {
    vehicleId: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    registrationNumber: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: {
            notEmpty: true
        }
    },
    vehicleType: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            isIn: [['truck', 'van', 'pickup', 'motorcycle']]
        }
    },
    make: {
        type: DataTypes.STRING,
        allowNull: true
    },
    model: {
        type: DataTypes.STRING,
        allowNull: true
    },
    henCapacity: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
            min: 0
        }
    },
    status: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: 'available',
        validate: {
            isIn: [['available', 'in-use', 'maintenance', 'retired']]
        }
    }
}, {
    tableName: 'vehicles',
    timestamps: true,
    paranoid: true // Soft delete
});

module.exports = Vehicle;
