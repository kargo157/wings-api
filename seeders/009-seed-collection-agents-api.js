'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        const now = new Date();

        // Collection agents snapshot from /api/users: active admin + manager users.
        await queryInterface.bulkUpdate(
            'users',
            {
                firstName: 'Admin',
                lastName: 'User',
                email: 'admin@wings.com',
                phone: '9876543210',
                role: 'admin',
                status: 'Active',
                updatedAt: now,
            },
            { username: 'admin' },
        );

        await queryInterface.bulkUpdate(
            'users',
            {
                firstName: 'Operations',
                lastName: 'Manager',
                email: 'manager@wings.com',
                phone: '9876543211',
                role: 'manager',
                status: 'Active',
                updatedAt: now,
            },
            { username: 'manager' },
        );
    },

    async down(queryInterface, Sequelize) {
        // No-op: this seeder synchronizes collection agent fields from API snapshots.
    },
};
