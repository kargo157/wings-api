const sequelize = require('../config/database');

async function fixSequences() {
    console.log('Resetting database sequences...');
    try {
        const [results] = await sequelize.query(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public' 
            AND table_type = 'BASE TABLE'
            AND table_name != 'SequelizeMeta';
        `);

        for (const row of results) {
            const tableName = row.table_name;
            try {
                // Check if 'id' column exists
                const [cols] = await sequelize.query(`
                    SELECT column_name 
                    FROM information_schema.columns 
                    WHERE table_name = '${tableName}' AND column_name = 'id';
                `);

                if (cols.length > 0) {
                    console.log(`  Resetting sequence for ${tableName}...`);
                    await sequelize.query(`
                        SELECT setval(
                            pg_get_serial_sequence('"${tableName}"', 'id'), 
                            COALESCE((SELECT MAX(id) FROM "${tableName}"), 0) + 1, 
                            false
                        );
                    `);
                }
            } catch (err) {
                // Some tables might not have sequences (e.g. junction tables)
                // console.log(`  Skipping ${tableName}: ${err.message}`);
            }
        }
        console.log('✓ All sequences reset.');
    } catch (error) {
        console.error('Error fixing sequences:', error);
    }
}

if (require.main === module) {
    fixSequences().then(() => process.exit());
}

module.exports = fixSequences;
