'use strict';

/**
 * Registry of rate names used across hen types. Kept in sync automatically
 * by henTypeController whenever a hen type's rates array is saved.
 *
 * Backfills from the rate names already configured on hen_types.rates so
 * existing installs start with a complete registry.
 *
 * @type {import('sequelize-cli').Migration}
 */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('rate_names', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      name: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true,
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
    });

    // Backfill: defaults plus every name already used on hen_types.rates,
    // deduplicated case-insensitively (first spelling seen wins)
    const [rows] = await queryInterface.sequelize.query(
      'SELECT rates FROM hen_types WHERE rates IS NOT NULL'
    );

    const seen = new Map(); // lower-cased name → original spelling
    ['Tentative Price', 'Billing Price'].forEach((name) => seen.set(name.toLowerCase(), name));
    rows.forEach((row) => {
      const rates = typeof row.rates === 'string' ? JSON.parse(row.rates) : row.rates;
      (Array.isArray(rates) ? rates : []).forEach((name) => {
        const trimmed = String(name).trim();
        if (trimmed && !seen.has(trimmed.toLowerCase())) {
          seen.set(trimmed.toLowerCase(), trimmed);
        }
      });
    });

    const now = new Date();
    await queryInterface.bulkInsert(
      'rate_names',
      [...seen.values()].map((name) => ({ name, createdAt: now, updatedAt: now }))
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable('rate_names');
  },
};
