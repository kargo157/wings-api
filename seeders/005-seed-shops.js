'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        const now = new Date();
        await queryInterface.bulkInsert('shops', [
            {
                code: 'SH-001',
                name: 'Fresh Chicken Center',
                owner: 'Abdur Rahman',
                location: 'Coimbatore',
                phoneNumber: '9444433333',
                status: 'Active',
                createdAt: now,
                updatedAt: now
            },
            {
                code: 'SH-002',
                name: 'Golden Poultry Shop',
                owner: 'Senthil',
                location: 'Tiruppur',
                phoneNumber: '9111122222',
                status: 'Active',
                createdAt: now,
                updatedAt: now
            }
        ]);
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete('shops', null, {});
    }
};
