'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        const now = new Date();
        await queryInterface.bulkInsert('users', [
            {
                username: 'admin',
                firstName: 'System',
                lastName: 'Admin',
                email: 'admin@wings.com',
                role: 'admin',
                status: 'Active',
                createdAt: now,
                updatedAt: now
            },
            {
                username: 'manager',
                firstName: 'Branch',
                lastName: 'Manager',
                email: 'manager@wings.com',
                role: 'manager',
                status: 'Active',
                phone: '9876543210',
                createdAt: now,
                updatedAt: now
            },
            {
                username: 'driver1',
                firstName: 'John',
                lastName: 'Driver',
                email: 'driver1@wings.com',
                role: 'driver',
                status: 'Active',
                phone: '9876543211',
                createdAt: now,
                updatedAt: now
            }
        ]);
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete('users', null, {});
    }
};
