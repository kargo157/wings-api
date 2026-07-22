'use strict';

/**
 * Reusable catalog of delivery zones. Shops reference a zone by name (the
 * shops.zone column already holds free-text zone names), so this table lets
 * those zones be managed (CRUD) in one place and reused across shops.
 *
 * Backfills from the distinct zone values already stored on shops so existing
 * installs start with a complete list.
 *
 * @type {import('sequelize-cli').Migration}
 */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('zones', {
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
      description: {
        type: Sequelize.STRING,
        allowNull: true,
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

    // Backfill: sensible defaults plus every zone already used on shops,
    // deduplicated case-insensitively (first spelling seen wins).
    const [rows] = await queryInterface.sequelize.query(
      "SELECT DISTINCT zone FROM shops WHERE zone IS NOT NULL AND zone <> ''"
    );

    const seen = new Map(); // lower-cased name → original spelling
    ['Zone-1', 'Zone-2', 'Zone-3'].forEach((name) => seen.set(name.toLowerCase(), name));
    rows.forEach((row) => {
      const trimmed = String(row.zone).trim();
      if (trimmed && !seen.has(trimmed.toLowerCase())) {
        seen.set(trimmed.toLowerCase(), trimmed);
      }
    });

    const now = new Date();
    await queryInterface.bulkInsert(
      'zones',
      [...seen.values()].map((name) => ({ name, createdAt: now, updatedAt: now }))
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable('zones');
  },
};
