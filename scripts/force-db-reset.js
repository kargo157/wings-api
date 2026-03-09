require('dotenv').config();
const { execSync } = require('child_process');
const sequelize = require('../config/database');

/**
 * Forces a full database reset:
 * 1. Drops all tables and custom ENUM types
 * 2. Runs all migrations to rebuild the schema
 * 3. Runs all seeders to populate sample data
 */
async function forceReset() {
    console.log('=== WINGS DB Force Reset ===\n');
    try {
        // 1. Get all tables in the public schema
        console.log('Step 1/3 — Dropping all tables...');
        const [tables] = await sequelize.query(`
            SELECT tablename FROM pg_catalog.pg_tables
            WHERE schemaname = 'public'
        `);

        for (const row of tables) {
            console.log(`  Dropping table: ${row.tablename}`);
            await sequelize.query(`DROP TABLE IF EXISTS "${row.tablename}" CASCADE`);
        }

        // 2. Drop all custom types (primarily ENUMs)
        const [types] = await sequelize.query(`
            SELECT t.typname FROM pg_type t
            JOIN pg_catalog.pg_namespace n ON n.oid = t.typnamespace
            WHERE n.nspname = 'public' AND t.typtype = 'e'
        `);

        for (const type of types) {
            console.log(`  Dropping type: ${type.typname}`);
            await sequelize.query(`DROP TYPE IF EXISTS "${type.typname}" CASCADE`);
        }

        console.log('✓ Database cleared.\n');
        await sequelize.close();

        // 3. Run migrations
        console.log('Step 2/3 — Running migrations...');
        execSync('npx sequelize-cli db:migrate', { stdio: 'inherit' });
        console.log('✓ Migrations complete.\n');

        // 4. Run seeders
        console.log('Step 3/3 — Running seeders...');
        execSync('npx sequelize-cli db:seed:all', { stdio: 'inherit' });
        console.log('✓ Seeders complete.\n');

        console.log('=== DB reset finished successfully ===');
    } catch (error) {
        console.error('\n✗ Error during database reset:', error.message);
        process.exit(1);
    }
}

forceReset();
