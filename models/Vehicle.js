const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const { setEnumCaseInsensitive } = require('../utils/modelHelpers');

const Vehicle = sequelize.define('Vehicle', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },

    registrationNumber: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: {
            notEmpty: true,
        },
    },
    vehicleType: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: 'pickup',
        validate: {
            isIn: [['truck', 'van', 'pickup']],
        },
    },
    make: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    purchaseYear: {
        type: DataTypes.INTEGER,
        allowNull: true,
    },
    henCapacity: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        validate: {
            min: 0,
        },
    },
    status: {
        type: DataTypes.ENUM('Active', 'Inactive', 'Maintenance'),
        allowNull: false,
        defaultValue: 'Active',
        set: setEnumCaseInsensitive('status'),
    },
    maintenance: {
        type: DataTypes.JSON,
        allowNull: true,
        defaultValue: [],
        validate: {
            isValidMaintenanceArray(value) {
                if (!Array.isArray(value)) {
                    throw new Error('maintenance must be an array');
                }
                value.forEach((record, index) => {
                    if (!record.date || !record.price) {
                        throw new Error(`maintenance[${index}] must have date and price (details are optional)`);
                    }
                    if (typeof record.price !== 'number' || record.price < 0) {
                        throw new Error(`maintenance[${index}].price must be a non-negative number`);
                    }
                });
            },
        },
    },
    serviceDate: {
        type: DataTypes.DATE,
        allowNull: true,
    },
    insuranceDate: {
        type: DataTypes.DATE,
        allowNull: true,
    },
    fcDueDate: {
        type: DataTypes.DATE,
        allowNull: true,
    },
    taxDate: {
        type: DataTypes.DATE,
        allowNull: true,
    },
    permitDate: {
        type: DataTypes.DATE,
        allowNull: true,
    },
    pollutionDate: {
        type: DataTypes.DATE,
        allowNull: true,
    },
    avgMileage: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: true,
        validate: {
            min: 0,
        },
    },
    diesel: {
        type: DataTypes.JSON,
        allowNull: true,
        defaultValue: [],
        validate: {
            isValidDieselArray(value) {
                if (!Array.isArray(value)) {
                    throw new Error('diesel must be an array');
                }
                value.forEach((record, index) => {
                    if (!record.date || record.amount === undefined) {
                        throw new Error(`diesel[${index}] must have date and amount`);
                    }
                    if (typeof record.amount !== 'number' || record.amount < 0) {
                        throw new Error(`diesel[${index}].amount must be a non-negative number`);
                    }
                });
            },
        },
    },
    permitByState: {
        type: DataTypes.JSON,
        allowNull: true,
        defaultValue: {},
        validate: {
            isValidPermitByState(value) {
                if (value !== null && typeof value !== 'object') {
                    throw new Error('permitByState must be an object with state codes as keys');
                }
            },
        },
    },
}, {
    tableName: 'vehicles',
    timestamps: true,
    paranoid: true,
});

// Virtual getter for days until next service
Vehicle.addHook('afterFind', (vehicles) => {
    if (!vehicles) return;

    const addDaysUntilService = (vehicle) => {
        if (!vehicle) return;
        
        if (!vehicle.serviceDate) {
            vehicle.dataValues.daysUntilService = null;
        } else {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const serviceDate = new Date(vehicle.serviceDate);
            serviceDate.setHours(0, 0, 0, 0);
            const diffTime = serviceDate - today;
            const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
            vehicle.dataValues.daysUntilService = diffDays;
        }
    };

    if (Array.isArray(vehicles)) {
        vehicles.forEach(addDaysUntilService);
    } else {
        addDaysUntilService(vehicles);
    }
});

module.exports = Vehicle;
