'use strict';

// Seed 005 — Shops (5)

module.exports = {
    async up(queryInterface, Sequelize) {
        const now = new Date();
        await queryInterface.bulkInsert('shops', [
            { code: 'SH001', name: 'Fresh Chicken Center', owner: 'Mohan Kumar', phoneNumber: '9300000001', location: 'Jayanagar, Bangalore', status: 'Active', discountPrice: 5.00, createdAt: now, updatedAt: now, deletedAt: null },
            { code: 'SH002', name: 'City Poultry Mart', owner: 'Anita Devi', phoneNumber: '9300000002', location: 'Marathahalli, Bangalore', status: 'Active', discountPrice: 3.50, createdAt: now, updatedAt: now, deletedAt: null },
            { code: 'SH003', name: 'Royal Chicken Shop', owner: 'Prakash Reddy', phoneNumber: '9300000003', location: 'Koramangala, Bangalore', status: 'Active', discountPrice: 4.00, createdAt: now, updatedAt: now, deletedAt: null },
            { code: 'SH004', name: 'Golden Hen Store', owner: 'Sunitha Rao', phoneNumber: '9300000004', location: 'Indiranagar, Bangalore', status: 'Active', discountPrice: 6.00, createdAt: now, updatedAt: now, deletedAt: null },
            { code: 'SH005', name: 'Farm Fresh Poultry', owner: 'Ravi Shankar', phoneNumber: '9300000005', location: 'Whitefield, Bangalore', status: 'Active', discountPrice: 2.50, createdAt: now, updatedAt: now, deletedAt: null }
        ]);
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete('shops', null, {});
    }
};
