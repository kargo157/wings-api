'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        // Remove username column and update role enum
        await queryInterface.sequelize.query(`
            BEGIN;

            -- Create new role enum type with updated values
            CREATE TYPE enum_users_role_new AS ENUM('admin', 'owner', 'driver', 'shop', 'collection', 'manager');

            -- Update the role column to use new enum
            ALTER TABLE users ALTER COLUMN role TYPE enum_users_role_new USING role::text::enum_users_role_new;

            -- Drop old enum type
            DROP TYPE enum_users_role CASCADE;

            -- Rename new enum to old name
            ALTER TYPE enum_users_role_new RENAME TO enum_users_role;

            -- Remove username column and its unique index
            DROP INDEX IF EXISTS "users_username_key";
            ALTER TABLE users DROP COLUMN username;

            COMMIT;
        `);
    },

    async down(queryInterface, Sequelize) {
        // Revert changes: add username column back and revert role enum
        await queryInterface.sequelize.query(`
            BEGIN;

            -- Add username column back
            ALTER TABLE users ADD COLUMN username VARCHAR(50);

            -- Add unique constraint back
            ALTER TABLE users ADD CONSTRAINT users_username_key UNIQUE (username);

            -- Create new role enum type with old values
            CREATE TYPE enum_users_role_new AS ENUM('admin', 'driver', 'manager', 'user');

            -- Update the role column to use old enum
            ALTER TABLE users ALTER COLUMN role TYPE enum_users_role_new USING
                CASE
                    WHEN role = 'owner' THEN 'admin'
                    WHEN role = 'shop' THEN 'user'
                    WHEN role = 'collection' THEN 'user'
                    ELSE role
                END::text::enum_users_role_new;

            -- Drop new enum type
            DROP TYPE enum_users_role CASCADE;

            -- Rename new enum to old name
            ALTER TYPE enum_users_role_new RENAME TO enum_users_role;

            COMMIT;
        `);
    }
};
