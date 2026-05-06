'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        const tableDesc = await queryInterface.describeTable('vehicles');

        // Rename year → purchaseYear only if year still exists
        if (tableDesc.year) {
            await queryInterface.sequelize.query(`ALTER TABLE vehicles RENAME COLUMN year TO "purchaseYear";`);
        }

        // Drop model column only if it still exists
        if (tableDesc.model) {
            await queryInterface.removeColumn('vehicles', 'model');
        }

        // Add permitByState only if missing
        const updatedDesc = await queryInterface.describeTable('vehicles');
        if (!updatedDesc.permitByState) {
            await queryInterface.addColumn('vehicles', 'permitByState', {
                type: Sequelize.JSON,
                allowNull: true,
                defaultValue: {},
            });
        }
    },

    async down(queryInterface, Sequelize) {
        const tableDesc = await queryInterface.describeTable('vehicles');

        if (tableDesc.permitByState) {
            await queryInterface.removeColumn('vehicles', 'permitByState');
        }

        if (!tableDesc.model) {
            await queryInterface.addColumn('vehicles', 'model', {
                type: Sequelize.STRING(100),
                allowNull: true,
            });
        }

        if (tableDesc.purchaseYear) {
            await queryInterface.sequelize.query(`ALTER TABLE vehicles RENAME COLUMN "purchaseYear" TO year;`);
        }
    }
};
