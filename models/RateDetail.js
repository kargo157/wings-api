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
    // Rate values keyed by the hen type's configured rate names
    // (HenType.rates), e.g. { "CTBTA": 95.25, "CPWA": 110.75 }
    values: {
        type: DataTypes.JSONB,
        allowNull: false,
        defaultValue: {}
    }
}, {
    tableName: 'rate_details',
    timestamps: true
});

module.exports = RateDetail;
