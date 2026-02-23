'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        const now = new Date();
        await queryInterface.bulkInsert('users', [
            {
                username: 'admin',
                firstName: 'Admin',
                lastName: 'User',
                email: 'admin@wings.com',
                phone: '9876543210',
                role: 'admin',
                status: 'Active',
                createdAt: now,
                updatedAt: now
            },
            {
                username: 'manager',
                firstName: 'Operations',
                lastName: 'Manager',
                email: 'manager@wings.com',
                phone: '9876543211',
                role: 'manager',
                status: 'Active',
                createdAt: now,
                updatedAt: now
            },
            {
                username: 'rajesh_driver',
                firstName: 'Rajesh',
                lastName: 'Kumar',
                email: 'rajesh@wings.com',
                phone: '9876543212',
                role: 'driver',
                status: 'Active',
                createdAt: now,
                updatedAt: now
            },
            {
                username: 'suresh_driver',
                firstName: 'Suresh',
                lastName: 'Patel',
                email: 'suresh@wings.com',
                phone: '9876543213',
                role: 'driver',
                status: 'Active',
                createdAt: now,
                updatedAt: now
            },
            {
                username: 'vijay_driver',
                firstName: 'Vijay',
                lastName: 'Singh',
                email: 'vijay@wings.com',
                phone: '9876543214',
                role: 'driver',
                status: 'Active',
                createdAt: now,
                updatedAt: now
            },
            {
                username: 'amit_driver',
                firstName: 'Amit',
                lastName: 'Sharma',
                email: 'amit@wings.com',
                phone: '9876543215',
                role: 'driver',
                status: 'Active',
                createdAt: now,
                updatedAt: now
            }
        ]);
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete('users', null, {});
    }
};
