require('dotenv').config({ path: '.env.test' });
const { Client } = require('pg');

async function setupTestDb() {
    const dbName = process.env.DB_NAME || 'wings_test';
    const config = {
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
    };

    const client = new Client({ ...config, database: 'postgres' });

    try {
        await client.connect();

        // Check if database exists
        const res = await client.query(`SELECT 1 FROM pg_database WHERE datname = $1`, [dbName]);

        if (res.rowCount === 0) {
            console.log(`Creating test database: ${dbName}...`);
            await client.query(`CREATE DATABASE ${dbName}`);
            console.log('✓ Test database created.');
        } else {
            console.log(`Test database ${dbName} already exists.`);
        }
    } catch (err) {
        console.error('✗ Error setting up test database:', err.message);
        process.exit(1);
    } finally {
        await client.end();
    }
}

setupTestDb();
