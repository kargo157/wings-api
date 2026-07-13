const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const HenType = sequelize.define('HenType', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    code: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: {
            notEmpty: true,
        },
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true,
    },
    rates: {
        type: DataTypes.JSON,
        allowNull: false,
        defaultValue: ['Tentative Price', 'Billing Price'],
    },
}, {
    tableName: 'hen_types',
    timestamps: true,
});

module.exports = HenType;
