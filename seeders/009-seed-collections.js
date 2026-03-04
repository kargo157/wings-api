'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('collections', null, {});
    // No initial collections - user will record manually for testing.
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('collections', null, {});
  }
};
