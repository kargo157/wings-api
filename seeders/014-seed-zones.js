'use strict';

/**
 * Zones seed data — matches zones used in shops and UI.
 */

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    await queryInterface.bulkDelete('zones', null, {});
    await queryInterface.bulkInsert('zones', [
      { id: 1, name: 'AP North', description: 'Andhra Pradesh – Northern zone', createdAt: new Date(), updatedAt: new Date() },
      { id: 2, name: 'AP Central', description: 'Andhra Pradesh – Central zone', createdAt: new Date(), updatedAt: new Date() },
      { id: 3, name: 'AP South', description: 'Andhra Pradesh – Southern zone', createdAt: new Date(), updatedAt: new Date() },
      { id: 4, name: 'TN North', description: 'Tamil Nadu – Northern zone', createdAt: new Date(), updatedAt: new Date() },
      { id: 5, name: 'TN West', description: 'Tamil Nadu – Western zone', createdAt: new Date(), updatedAt: new Date() },
      { id: 6, name: 'TN Central', description: 'Tamil Nadu – Central zone', createdAt: new Date(), updatedAt: new Date() },
      { id: 7, name: 'TN South', description: 'Tamil Nadu – Southern zone', createdAt: new Date(), updatedAt: new Date() },
    ]);
    // Reset auto‑increment sequence to max id
    await queryInterface.sequelize.query(
      `SELECT setval('zones_id_seq', (SELECT COALESCE(MAX(id), 0) FROM zones));`
    );
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('zones', null, {});
  },
};
