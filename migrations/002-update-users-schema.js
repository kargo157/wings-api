'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        // Remove username column and update role enum
        await queryInterface.sequelize.query(`
            BEGIN;

            -- Drop the unique constraint on username first (this also drops the index)
            ALTER TABLE users DROP CONSTRAINT IF EXISTS users_username_key;

            -- Drop the default constraint on role temporarily
            ALTER TABLE users ALTER COLUMN role DROP DEFAULT;

            -- Create new role enum type with updated values
            CREATE TYPE enum_users_role_new AS ENUM('admin', 'owner', 'driver', 'shop', 'collection', 'manager');

            -- Update the role column to use new enum, converting old values to new ones
            ALTER TABLE users ALTER COLUMN role TYPE enum_users_role_new USING
                CASE
                    WHEN role = 'user' THEN 'driver'::enum_users_role_new
                    ELSE role::text::enum_users_role_new
                END;

            -- Set new default value
            ALTER TABLE users ALTER COLUMN role SET DEFAULT 'driver';

            -- Drop old enum type
            DROP TYPE enum_users_role CASCADE;

            -- Rename new enum to old name
            ALTER TYPE enum_users_role_new RENAME TO enum_users_role;

            -- Remove username column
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

            -- Drop the default temporarily
            ALTER TABLE users ALTER COLUMN role DROP DEFAULT;

            -- Create new role enum type with old values
            CREATE TYPE enum_users_role_new AS ENUM('admin', 'driver', 'manager', 'user');

            -- Update the role column to use old enum
            ALTER TABLE users ALTER COLUMN role TYPE enum_users_role_new USING
                CASE
                    WHEN role = 'owner' THEN 'admin'::enum_users_role_new
                    WHEN role = 'shop' THEN 'user'::enum_users_role_new
                    WHEN role = 'collection' THEN 'user'::enum_users_role_new
                    ELSE role::text::enum_users_role_new
                END;

            -- Set old default value
            ALTER TABLE users ALTER COLUMN role SET DEFAULT 'user';

            -- Drop new enum type
            DROP TYPE enum_users_role CASCADE;

            -- Rename new enum to old name
            ALTER TYPE enum_users_role_new RENAME TO enum_users_role;

            COMMIT;
        `);
    }
};
