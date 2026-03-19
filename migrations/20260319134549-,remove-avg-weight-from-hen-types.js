'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.removeColumn('hen_types', 'avgWeightPerHen');
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.addColumn('hen_types', 'avgWeightPerHen', {
      type: Sequelize.DECIMAL(5, 2),
      allowNull: true,
    });
  }
};
