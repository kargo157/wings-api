'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.renameColumn('collections', 'referenceNumber', 'billNumber');
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.renameColumn('collections', 'billNumber', 'referenceNumber');
  }
};
