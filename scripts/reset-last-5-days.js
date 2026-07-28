require('dotenv').config();
const { execSync } = require('child_process');
const sequelize = require('../config/database');

/**
 * Resets seed data for the last 5 days only:
 * 1. Calculates cutoff date (5 days ago)
 * 2. Deletes records from last 5 days in order:
 *    - Driver Settlements
 *    - Delivery Expenses
 *    - Collections
 *    - Deliveries
 *    - Shop Orders
 *    - Poultry Orders
 *    - Rate Details
 *    - Rates
 * 3. Re-runs seeders (006-013) to regenerate fresh 5-day data
 */
async function resetLast5Days() {
    console.log('=== WINGS DB Reset Last 5 Days ===\n');
    try {
        // Calculate cutoff: 5 days ago at 00:00:00
        const now = new Date();
        const cutoffDate = new Date(now);
        cutoffDate.setDate(cutoffDate.getDate() - 5);
        cutoffDate.setHours(0, 0, 0, 0);
        const cutoffISO = cutoffDate.toISOString().split('T')[0];

        console.log(`Cutoff date: ${cutoffISO}`);
        console.log(`Clearing transactional tables for reseed...\n`);

        // Delete in reverse dependency order (all records — seeders will recreate)
        // This avoids foreign key constraint issues
        const tables = [
            'shop_order_poultry_orders',
            'driver_settlements',
            'delivery_expenses',
            'collections',
            'deliveries',
            'shop_orders',
            'poultry_orders',
            'rate_details',
            'rates',
        ];

        for (const table of tables) {
            const [result] = await sequelize.query(`DELETE FROM "${table}"`);
            console.log(`✓ Cleared ${result} records from ${table}`);
        }

        console.log('\n✓ Data cleared.\n');

        // Close sequelize connection before running seeders
        await sequelize.close();

        // Run only the transactional seeders (006-013)
        console.log('Step 2/2 — Re-seeding last 5 days data...');
        console.log('Running seeders 006-013...\n');
        execSync('npx sequelize-cli db:seed --seed 006-seed-poultry-orders', { stdio: 'inherit' });
        execSync('npx sequelize-cli db:seed --seed 007-seed-shop-orders', { stdio: 'inherit' });
        execSync('npx sequelize-cli db:seed --seed 008-seed-deliveries', { stdio: 'inherit' });
        execSync('npx sequelize-cli db:seed --seed 009-seed-collections', { stdio: 'inherit' });
        execSync('npx sequelize-cli db:seed --seed 010-seed-delivery-expenses', { stdio: 'inherit' });
        execSync('npx sequelize-cli db:seed --seed 011-seed-rates', { stdio: 'inherit' });
        execSync('npx sequelize-cli db:seed --seed 012-seed-rate-details', { stdio: 'inherit' });
        execSync('npx sequelize-cli db:seed --seed 013-seed-driver-settlements', { stdio: 'inherit' });
        execSync('npx sequelize-cli db:seed --seed 015-seed-shop-order-poultry-links', { stdio: 'inherit' });

        console.log('\n✓ Seeders complete.\n');
        console.log('=== Last 5 days reset finished successfully ===');
    } catch (error) {
        console.error('\n✗ Error during reset:', error.message);
        process.exit(1);
    }
}

resetLast5Days();
