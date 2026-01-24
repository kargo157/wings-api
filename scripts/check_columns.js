require('dotenv').config();
const { Client } = require('pg');

const config = {
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
};

async function checkColumns() {
    const client = new Client(config);
    try {
        await client.connect();
        console.log(`Connected to database: ${config.database}`);

        const query = `
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'poultry_orders';
    `;

        const res = await client.query(query);
        if (res.rowCount === 0) {
            console.log('Table poultry_orders does not exist.');
        } else {
            console.log('Columns in poultry_orders:');
            res.rows.forEach(row => {
                console.log(`- ${row.column_name} (${row.data_type})`);
            });

            const hasStatus = res.rows.some(row => row.column_name === 'status');
            console.log(`\nHas 'status' column? ${hasStatus}`);
        }
    } catch (err) {
        console.error('Error checking columns:', err);
    } finally {
        await client.end();
    }
}

checkColumns();
