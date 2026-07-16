const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");
const { setEnumCaseInsensitive } = require("../utils/modelHelpers");

const Shop = sequelize.define(
  "Shop",
  {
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
    owner: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM("Active", "Inactive"),
      allowNull: false,
      defaultValue: "Active",
      set: setEnumCaseInsensitive("status"),
    },

    // Address fields
    zone: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    city: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    district: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    state: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    pin_code: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    country: {
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: "India",
    },

    // Pricing fields
    discountPrice: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
      defaultValue: 0,
      comment: "Deduction from order billing",
    },

    additionalPrice: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
      defaultValue: 0,
      comment: "Additional price markup/deduction",
    },

    choosePrice: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: "Selected price type from Rates model (VENCOB, CTBTA, CPWA, Billing Price, or custom rate name)",
    },

    phone: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },

    openingBalance: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      defaultValue: 0,
      comment: "Amount the shop owed before this system went live",
    },

    creditLimit: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: true,
      comment: "Warn when outstanding exceeds this amount",
    },
  },
  {
    tableName: "shops",
    timestamps: true,
    paranoid: true,
  },
);

module.exports = Shop;
