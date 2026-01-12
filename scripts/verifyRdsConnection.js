#!/usr/bin/env node

/**
 * RDS Connection Verification Script
 * Tests AWS Aurora PostgreSQL connection before running migrations
 */

require('dotenv').config();
const { Sequelize } = require('sequelize');
const fs = require('fs');
const path = require('path');

console.log('\n========================================');
console.log('  AWS Aurora RDS Connection Test');
console.log('========================================\n');

// Check environment variables
console.log('📋 Checking configuration...\n');

const requiredVars = ['DB_HOST', 'DB_NAME', 'DB_USER', 'DB_PASSWORD'];
const missingVars = requiredVars.filter(v => !process.env[v]);

if (missingVars.length > 0) {
    console.error('❌ Missing required environment variables:');
    missingVars.forEach(v => console.error(`   - ${v}`));
    console.error('\n💡 Update your .env file with RDS credentials');
    console.error('   See .env.example for reference\n');
    process.exit(1);
}

console.log('✅ Required variables found:');
console.log(`   DB_HOST: ${process.env.DB_HOST}`);
console.log(`   DB_NAME: ${process.env.DB_NAME}`);
console.log(`   DB_USER: ${process.env.DB_USER}`);
console.log(`   DB_PORT: ${process.env.DB_PORT || 5432}`);
console.log(`   DB_SSL: ${process.env.DB_SSL || 'false'}`);

// Check SSL certificate
if (process.env.DB_SSL === 'true') {
    const certPath = path.resolve(__dirname, '..', 'config', 'rds-ca-bundle.pem');
    if (fs.existsSync(certPath)) {
        console.log(`\n✅ SSL certificate found: ${certPath}`);
    } else {
        console.log(`\n⚠️  SSL certificate not found: ${certPath}`);
        console.log('   Run: npm run rds:download-cert');
    }
}

// Test connection
console.log('\n🔌 Testing database connection...\n');

const sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASSWORD,
    {
        host: process.env.DB_HOST,
        port: process.env.DB_PORT || 5432,
        dialect: 'postgres',
        logging: false,
        dialectOptions: {
            ssl: process.env.DB_SSL === 'true' ? {
                require: true,
                rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false'
            } : false
        }
    }
);

async function testConnection() {
    try {
        // Test authentication
        await sequelize.authenticate();
        console.log('✅ Connection successful!');

        // Get database version
        const [result] = await sequelize.query('SELECT version()');
        console.log(`   PostgreSQL: ${result[0].version.split(',')[0]}`);

        // Get current database
        const [dbResult] = await sequelize.query('SELECT current_database()');
        console.log(`   Database: ${dbResult[0].current_database}`);

        // Get connection count
        const [connResult] = await sequelize.query(
            "SELECT count(*) as count FROM pg_stat_activity WHERE datname = current_database()"
        );
        console.log(`   Active connections: ${connResult[0].count}`);

        // Test write permission
        try {
            await sequelize.query('CREATE TABLE IF NOT EXISTS rds_connection_test (id SERIAL PRIMARY KEY, tested_at TIMESTAMPTZ DEFAULT NOW())');
            await sequelize.query('INSERT INTO rds_connection_test DEFAULT VALUES');
            const [testResult] = await sequelize.query('SELECT COUNT(*) as count FROM rds_connection_test');
            console.log(`   Write test: ${testResult[0].count} records`);
            await sequelize.query('DROP TABLE IF EXISTS rds_connection_test');
            console.log('   Cleanup: Success');
        } catch (error) {
            console.error('   ⚠️  Write test failed:', error.message);
        }

        await sequelize.close();

        console.log('\n========================================');
        console.log('  ✅ RDS Connection Test PASSED');
        console.log('========================================\n');
        console.log('Next steps:');
        console.log('  1. npm run db:migrate:status');
        console.log('  2. npm run db:migrate');
        console.log('  3. npm run db:seed');
        console.log('  4. npm run dev\n');

        process.exit(0);

    } catch (error) {
        console.error('\n❌ Connection failed:', error.message);

        if (error.message.includes('ENOTFOUND') || error.message.includes('EHOSTUNREACH')) {
            console.error('\n💡 Troubleshooting:');
            console.error('   - Verify DB_HOST is correct');
            console.error('   - Check security group allows port 5432');
            console.error('   - Ensure database is publicly accessible');
            console.error('   - Verify VPC configuration');
        } else if (error.message.includes('password authentication failed')) {
            console.error('\n💡 Troubleshooting:');
            console.error('   - Verify DB_USER and DB_PASSWORD');
            console.error('   - Check AWS RDS console for correct credentials');
        } else if (error.message.includes('database') && error.message.includes('does not exist')) {
            console.error('\n💡 Troubleshooting:');
            console.error(`   - Create database: ${process.env.DB_NAME}`);
            console.error('   - Or update DB_NAME in .env');
        } else if (error.message.includes('SSL') || error.message.includes('ssl')) {
            console.error('\n💡 Troubleshooting:');
            console.error('   - Run: npm run rds:download-cert');
            console.error('   - Set DB_SSL=true in .env');
        }

        console.error('\n========================================\n');
        process.exit(1);
    }
}

testConnection();
