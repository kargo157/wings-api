'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('hen_types', null, {});
    await queryInterface.bulkInsert('hen_types', [
  {
    "id": 1,
    "code": "BROILER",
    "name": "Broiler",
    "description": "Fast-growing meat breed",
    "createdAt": "2026-03-04T15:21:01.177Z",
    "updatedAt": "2026-03-04T15:21:01.177Z"
  },
  {
    "id": 2,
    "code": "LAYER",
    "name": "Layer",
    "description": "Egg-laying breed",
    "createdAt": "2026-03-04T15:21:01.177Z",
    "updatedAt": "2026-03-04T15:21:01.177Z"
  },
  {
    "id": 3,
    "code": "COUNTRY",
    "name": "Country",
    "description": "Native / desi breed",
    "createdAt": "2026-03-04T15:21:01.177Z",
    "updatedAt": "2026-03-04T15:21:01.177Z"
  }
]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('hen_types', null, {});
  }
};
