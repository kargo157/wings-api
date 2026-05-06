'use strict';

// Inline BEGIN/COMMIT inside sequelize.query() causes the migration runner's own
// transaction to be committed early, which prevents SequelizeMeta from being
// updated correctly. Each statement is now run individually and wrapped in
// existence checks so this migration is fully idempotent.

module.exports = {
    async up(queryInterface, Sequelize) {
        // 1. Drop username unique constraint if it still exists
        await queryInterface.sequelize.query(`
            ALTER TABLE users DROP CONSTRAINT IF EXISTS users_username_key;
        `);

        // 2. Drop username index if it still exists
        await queryInterface.sequelize.query(`
            DROP INDEX IF EXISTS users_username_key;
        `);

        // 3. Only update the role ENUM if it still has the old values (no 'owner' label)
        const [roleEnumRows] = await queryInterface.sequelize.query(`
            SELECT 1 FROM pg_enum e
            JOIN pg_type t ON t.oid = e.enumtypid
            WHERE t.typname = 'enum_users_role' AND e.enumlabel = 'owner'
            LIMIT 1;
        `);

        if (roleEnumRows.length === 0) {
            // ENUM doesn't have 'owner' yet — needs updating
            // Drop any partially-created temp type from a previous failed run
            await queryInterface.sequelize.query(`
                DROP TYPE IF EXISTS enum_users_role_new;
            `);

            await queryInterface.sequelize.query(`
                CREATE TYPE enum_users_role_new AS ENUM('admin', 'owner', 'driver', 'shop', 'collection', 'manager');
            `);

            // Drop default before changing type
            await queryInterface.sequelize.query(`
                ALTER TABLE users ALTER COLUMN role DROP DEFAULT;
            `);

            await queryInterface.sequelize.query(`
                ALTER TABLE users ALTER COLUMN role TYPE enum_users_role_new USING
                    CASE
                        WHEN role::text = 'user' THEN 'driver'::enum_users_role_new
                        ELSE role::text::enum_users_role_new
                    END;
            `);

            await queryInterface.sequelize.query(`
                ALTER TABLE users ALTER COLUMN role SET DEFAULT 'driver';
            `);

            // Drop old type (role column already uses enum_users_role_new, so CASCADE is safe)
            await queryInterface.sequelize.query(`
                DROP TYPE IF EXISTS enum_users_role CASCADE;
            `);

            await queryInterface.sequelize.query(`
                ALTER TYPE enum_users_role_new RENAME TO enum_users_role;
            `);
        }

        // 4. Drop username column if it still exists
        const tableDesc = await queryInterface.describeTable('users');
        if (tableDesc.username) {
            await queryInterface.removeColumn('users', 'username');
        }
    },

    async down(queryInterface, Sequelize) {
        // 1. Re-add username column if missing
        const tableDesc = await queryInterface.describeTable('users');
        if (!tableDesc.username) {
            await queryInterface.addColumn('users', 'username', {
                type: Sequelize.STRING(50),
                allowNull: true,
            });
            await queryInterface.sequelize.query(`
                ALTER TABLE users ADD CONSTRAINT users_username_key UNIQUE (username);
            `);
        }

        // 2. Revert role ENUM to old values only if it currently has 'owner'
        const [roleEnumRows] = await queryInterface.sequelize.query(`
            SELECT 1 FROM pg_enum e
            JOIN pg_type t ON t.oid = e.enumtypid
            WHERE t.typname = 'enum_users_role' AND e.enumlabel = 'owner'
            LIMIT 1;
        `);

        if (roleEnumRows.length > 0) {
            await queryInterface.sequelize.query(`DROP TYPE IF EXISTS enum_users_role_new;`);

            await queryInterface.sequelize.query(`
                CREATE TYPE enum_users_role_new AS ENUM('admin', 'driver', 'manager', 'user');
            `);

            await queryInterface.sequelize.query(`ALTER TABLE users ALTER COLUMN role DROP DEFAULT;`);

            await queryInterface.sequelize.query(`
                ALTER TABLE users ALTER COLUMN role TYPE enum_users_role_new USING
                    CASE
                        WHEN role::text = 'owner'      THEN 'admin'::enum_users_role_new
                        WHEN role::text = 'shop'       THEN 'user'::enum_users_role_new
                        WHEN role::text = 'collection' THEN 'user'::enum_users_role_new
                        ELSE role::text::enum_users_role_new
                    END;
            `);

            await queryInterface.sequelize.query(`ALTER TABLE users ALTER COLUMN role SET DEFAULT 'user';`);
            await queryInterface.sequelize.query(`DROP TYPE IF EXISTS enum_users_role CASCADE;`);
            await queryInterface.sequelize.query(`ALTER TYPE enum_users_role_new RENAME TO enum_users_role;`);
        }
    }
};
