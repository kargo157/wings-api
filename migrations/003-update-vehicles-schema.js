'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        // Remove model field and rename year to purchaseYear
        await queryInterface.sequelize.query(`
            BEGIN;

            -- Rename year column to purchaseYear
            ALTER TABLE vehicles RENAME COLUMN year TO "purchaseYear";

            -- Drop model column
            ALTER TABLE vehicles DROP COLUMN model;

            COMMIT;
        `);

        // Add permitByState column as JSON to store state-wise permit expiry dates
        await queryInterface.addColumn('vehicles', 'permitByState', {
            type: Sequelize.JSON,
            allowNull: true,
            defaultValue: {},
            comment: 'State-wise permit expiry dates: {"AP": "2026-05-01", "KA": "2026-06-15"}'
        });
    },

    async down(queryInterface, Sequelize) {
        // Revert changes
        await queryInterface.sequelize.query(`
            BEGIN;

            -- Remove permitByState column
            ALTER TABLE vehicles DROP COLUMN IF EXISTS "permitByState";

            -- Add back model column
            ALTER TABLE vehicles ADD COLUMN model VARCHAR(100);

            -- Rename purchaseYear back to year
            ALTER TABLE vehicles RENAME COLUMN "purchaseYear" TO year;

            COMMIT;
        `);
    }
};
