const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Rate = sequelize.define('Rate', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    date: {
        type: DataTypes.DATE,
        allowNull: false
    },
    vencob: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },
    ctbta: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },
    cpwa: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    }
}, {
    tableName: 'rates',
    timestamps: true,
    paranoid: true
});

module.exports = Rate;
