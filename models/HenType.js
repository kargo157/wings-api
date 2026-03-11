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
    avgWeightPerHen: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: true,
        validate: {
            min: 0,
        },
    },
}, {
    tableName: 'hen_types',
    timestamps: true,
});

module.exports = HenType;
