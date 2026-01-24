require('dotenv').config({ path: '.env.test' });
const { Client } = require('pg');

const config = {
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
};

async function createDb() {
    const client = new Client({ ...config, database: 'postgres' }); // Connect to default DB
    try {
        await client.connect();
        const dbName = process.env.DB_NAME;
        console.log(`Checking if database ${dbName} exists...`);
        const res = await client.query(`SELECT 1 FROM pg_database WHERE datname = '${dbName}'`);
        if (res.rowCount === 0) {
            console.log(`Database ${dbName} does not exist. Creating...`);
            await client.query(`CREATE DATABASE "${dbName}"`); // Quote name to be safe
            console.log(`Database ${dbName} created.`);
        } else {
            console.log(`Database ${dbName} already exists.`);
        }
    } catch (err) {
        console.error('Error creating database:', err);
        // process.exit(1); // Don't crash if optional
    } finally {
        await client.end();
    }
}

createDb();
