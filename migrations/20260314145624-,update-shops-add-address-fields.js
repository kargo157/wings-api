'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    // Remove old columns
    await queryInterface.removeColumn('shops', 'location');
    await queryInterface.removeColumn('shops', 'phoneNumber');

    // Add new address fields
    await queryInterface.addColumn('shops', 'zone', {
      type: Sequelize.STRING,
      allowNull: true,
    });

    await queryInterface.addColumn('shops', 'city', {
      type: Sequelize.STRING,
      allowNull: true,
    });

    await queryInterface.addColumn('shops', 'district', {
      type: Sequelize.STRING,
      allowNull: true,
    });

    await queryInterface.addColumn('shops', 'state', {
      type: Sequelize.STRING,
      allowNull: true,
    });

    await queryInterface.addColumn('shops', 'pin_code', {
      type: Sequelize.STRING,
      allowNull: true,
    });

    await queryInterface.addColumn('shops', 'country', {
      type: Sequelize.STRING,
      allowNull: true,
      defaultValue: 'India',
    });

    // Add new pricing fields
    await queryInterface.addColumn('shops', 'additionalPrice', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
      defaultValue: 0,
      comment: 'Additional price markup/deduction',
    });

    await queryInterface.addColumn('shops', 'choosePrice', {
      type: Sequelize.ENUM('CTBTA', 'CPWA'),
      allowNull: true,
      comment: 'Selected price type from Rates model',
    });
  },

  async down (queryInterface, Sequelize) {
    // Remove new columns
    await queryInterface.removeColumn('shops', 'choosePrice');
    await queryInterface.removeColumn('shops', 'additionalPrice');
    await queryInterface.removeColumn('shops', 'country');
    await queryInterface.removeColumn('shops', 'pin_code');
    await queryInterface.removeColumn('shops', 'state');
    await queryInterface.removeColumn('shops', 'district');
    await queryInterface.removeColumn('shops', 'city');
    await queryInterface.removeColumn('shops', 'zone');

    // Restore old columns
    await queryInterface.addColumn('shops', 'phoneNumber', {
      type: Sequelize.STRING,
      allowNull: true,
    });

    await queryInterface.addColumn('shops', 'location', {
      type: Sequelize.STRING,
      allowNull: true,
    });
  }
};
