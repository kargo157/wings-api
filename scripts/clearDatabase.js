require('dotenv').config();
const {
    sequelize,
    User,
    Vehicle,
    Shop,
    ShopOrder,
    ShopOrderDetail,
    HenType,
    PoultryFarm,
    Delivery
} = require('../models');

const clearDatabase = async () => {
    try {
        console.log('Starting database cleanup...');

        // Sync database with force: true to drop and recreate all tables
        await sequelize.sync({ force: true });
        console.log('✓ All tables dropped and recreated (empty)');

        console.log('✓ Database cleared successfully!');
        await sequelize.close();

    } catch (error) {
        console.error('✗ Error clearing database:', error);
        process.exit(1);
    }
};

clearDatabase();
