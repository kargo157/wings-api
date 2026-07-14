'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.removeColumn('hen_types', 'tentativePrice');
    await queryInterface.removeColumn('hen_types', 'billingPrice');
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.addColumn('hen_types', 'tentativePrice', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
    });
    await queryInterface.addColumn('hen_types', 'billingPrice', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
    });
  }
};
