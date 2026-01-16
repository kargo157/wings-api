const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const PoultryFarm = sequelize.define('PoultryFarm', {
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
    location: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    owner: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    pointOfContactName: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    pointOfContactPhone: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    phone: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    status: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: 'Active',
        validate: {
            isIn: [['Active', 'Inactive']],
        },
    },
}, {
    tableName: 'poultry_farms',
    timestamps: true,
});

module.exports = PoultryFarm;
