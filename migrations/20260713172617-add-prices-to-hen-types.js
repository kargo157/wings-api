'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('hen_types', 'tentativePrice', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
      defaultValue: null,
      comment: 'Provisional or estimated price for hen type',
    });

    await queryInterface.addColumn('hen_types', 'billingPrice', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
      defaultValue: null,
      comment: 'Actual price used for order billing and invoicing',
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('hen_types', 'tentativePrice');
    await queryInterface.removeColumn('hen_types', 'billingPrice');
  }
};
