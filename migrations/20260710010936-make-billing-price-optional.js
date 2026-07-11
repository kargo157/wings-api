'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.changeColumn('poultry_orders', 'billingPrice', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.changeColumn('poultry_orders', 'billingPrice', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: false,
    });
  },
};
