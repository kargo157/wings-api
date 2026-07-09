const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const RateDetail = sequelize.define('RateDetail', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    rateId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'rates',
            key: 'id'
        }
    },
    henTypeId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'hen_types',
            key: 'id'
        }
    },
    tentativeRate: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },
    avgWeightPerHen: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },
    vencob: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true
    },
    ctbta: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true
    },
    cpwa: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true
    }
}, {
    tableName: 'rate_details',
    timestamps: true
});

module.exports = RateDetail;
