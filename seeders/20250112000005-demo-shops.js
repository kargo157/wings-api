'use strict';

/**
 * Seeder: Demo Shops
 * Creates demo shop data for poultry retail
 */

module.exports = {
    async up(queryInterface, Sequelize) {
        const now = new Date();

        await queryInterface.bulkInsert('shops', [
            {
                code: 'SH001',
                name: 'Fresh Chicken Center',
                owner: 'Ganesh Pillai',
                phoneNumber: '9876601234',
                location: 'T. Nagar, Chennai',
                status: 'active',
                createdAt: now,
                updatedAt: now,
                deletedAt: null
            },
            {
                code: 'SH002',
                name: 'Poultry Paradise',
                owner: 'Arjun Reddy',
                phoneNumber: '9876602345',
                location: 'Anna Nagar, Chennai',
                status: 'active',
                createdAt: now,
                updatedAt: now,
                deletedAt: null
            },
            {
                code: 'SH003',
                name: 'City Chicken Shop',
                owner: 'Mohammed Ali',
                phoneNumber: '9876603456',
                location: 'Vadapalani, Chennai',
                status: 'active',
                createdAt: now,
                updatedAt: now,
                deletedAt: null
            },
            {
                code: 'SH004',
                name: 'Meat & Poultry Mart',
                owner: 'Sathya Narayanan',
                phoneNumber: '9876604567',
                location: 'Adyar, Chennai',
                status: 'active',
                createdAt: now,
                updatedAt: now,
                deletedAt: null
            },
            {
                code: 'SH005',
                name: 'Chicken Hub',
                owner: 'Prakash Kumar',
                phoneNumber: '9876605678',
                location: 'Velachery, Chennai',
                status: 'suspended',
                createdAt: now,
                updatedAt: now,
                deletedAt: null
            }
        ], {});
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete('shops', {
            code: {
                [Sequelize.Op.in]: ['SH001', 'SH002', 'SH003', 'SH004', 'SH005']
            }
        }, {});
    }
};
