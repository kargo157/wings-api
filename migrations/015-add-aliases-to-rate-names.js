'use strict';

/**
 * aliases holds every former spelling of a rate name. Renames never rewrite
 * historical rate_details — old rows keep their original key, and price
 * lookups resolve through these aliases, so past data and calculations are
 * unaffected by a rename.
 *
 * @type {import('sequelize-cli').Migration}
 */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('rate_names', 'aliases', {
      type: Sequelize.JSONB,
      allowNull: false,
      defaultValue: [],
    });
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('rate_names', 'aliases');
  },
};
