const { execSync } = require('child_process');
const path = require('path');
require('dotenv').config({ path: '.env.test' });

module.exports = async () => {
    console.log('\n--- Global Test Setup ---');

    try {
        // 1. Ensure test database exists
        console.log('Ensuring test database exists...');
        execSync('node scripts/setup-test-db.js', { stdio: 'inherit' });

        // 2. Clear and rebuild the test database
        // We force-reset to ensure a clean baseline from migrations/seeds
        console.log('Rebuilding test database schema and seeds...');

        // We use npx to ensure we use the local versions
        // We set NODE_ENV=test explicitly for the shell
        const envVars = { ...process.env, NODE_ENV: 'test' };

        execSync('npm run db:force-reset', { env: envVars, stdio: 'inherit' });
        execSync('npm run db:migrate', { env: envVars, stdio: 'inherit' });
        execSync('npm run db:seed', { env: envVars, stdio: 'inherit' });
        execSync('node scripts/fix-sequences.js', { env: envVars, stdio: 'inherit' });

        console.log('✓ Global Test Environment Ready\n');
    } catch (error) {
        console.error('✗ Global setup failed:', error.message);
        process.exit(1);
    }
};
