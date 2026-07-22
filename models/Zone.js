const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

/**
 * A reusable delivery zone. Shops store a zone by name (shops.zone), and this
 * catalog is the managed source for those names so the same zones can be
 * reused everywhere and edited in one place.
 */
const Zone = sequelize.define('Zone', {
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
    description: {
        type: DataTypes.STRING,
        allowNull: true,
    },
}, {
    tableName: 'zones',
    timestamps: true,
});

module.exports = Zone;
