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

            -- Replace diesel JSON structure with enhanced schema
            -- Update existing diesel records to include amountPerLiter and vehicleKM
            ALTER TABLE vehicles ALTER COLUMN diesel SET DEFAULT '[]'::jsonb;

            -- Add permitByState column as JSON to store state-wise permit expiry dates
            ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS "permitByState" JSONB DEFAULT '{}'::jsonb;
            COMMENT ON COLUMN vehicles."permitByState" IS 'State-wise permit expiry dates: {"AP": "05/Jan/26", "KA": "10/Feb/26"}';

            COMMIT;
        `);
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
