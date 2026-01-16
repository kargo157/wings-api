require('dotenv').config();
const sequelize = require('../config/database');

/**
 * This script forces a database reset by dropping all tables and custom types
 * in the public schema. This is useful when migrations are out of sync with 
 * the database state.
 */
async function forceReset() {
    console.log('Starting Force Reset of Database...');
    try {
        // 1. Get all tables in the public schema
        const [tables] = await sequelize.query(`
      SELECT tablename FROM pg_catalog.pg_tables 
      WHERE schemaname = 'public'
    `);

        // 2. Drop all tables
        for (const row of tables) {
            console.log(`Dropping table: ${row.tablename}`);
            await sequelize.query(`DROP TABLE IF EXISTS "${row.tablename}" CASCADE`);
        }

        // 3. Drop all custom types (primarily ENUMs)
        const [types] = await sequelize.query(`
      SELECT t.typname FROM pg_type t 
      JOIN pg_catalog.pg_namespace n ON n.oid = t.typnamespace 
      WHERE n.nspname = 'public' AND t.typtype = 'e'
    `);

        for (const type of types) {
            console.log(`Dropping type: ${type.typname}`);
            await sequelize.query(`DROP TYPE IF EXISTS "${type.typname}" CASCADE`);
        }

        console.log('\n✓ Database cleared successfully.');
        console.log('You can now run "npm run db:migrate" to rebuild the schema.');
    } catch (error) {
        console.error('\n✗ Error during database reset:', error);
        console.error(error.message);
    } finally {
        await sequelize.close();
    }
}

forceReset();
