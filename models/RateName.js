const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

/**
 * Registry of every rate name used across hen types (e.g. 'Tentative Price',
 * 'Billing Price', 'CTBTA'). Auto-populated whenever a hen type is created
 * or updated, so the same name is suggested everywhere and spelling drift
 * ('Tentative Rate' vs 'Tentative Price') can't creep in.
 */
const RateName = sequelize.define('RateName', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: {
            notEmpty: true,
        },
    },
    // Former spellings of this name. Renames never rewrite historical
    // rate_details values — price lookups resolve through these instead.
    aliases: {
        type: DataTypes.JSONB,
        allowNull: false,
        defaultValue: [],
    },
}, {
    tableName: 'rate_names',
    timestamps: true,
});

module.exports = RateName;
