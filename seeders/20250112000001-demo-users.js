'use strict';

/**
 * Seeder: Demo Users
 * Creates initial admin and test users
 */

module.exports = {
    async up(queryInterface, Sequelize) {
        const now = new Date();

        await queryInterface.bulkInsert('users', [
            {
                username: 'admin',
                firstName: 'System',
                lastName: 'Admin',
                email: 'admin@wings.com',
                phone: null,
                role: 'admin',
                status: 'active',
                createdAt: now,
                updatedAt: now
            },
            {
                username: 'driver1',
                firstName: 'John',
                lastName: 'Doe',
                email: 'john.doe@wings.com',
                phone: '9876543210',
                role: 'driver',
                status: 'active',
                createdAt: now,
                updatedAt: now
            },
            {
                username: 'manager1',
                firstName: 'Jane',
                lastName: 'Smith',
                email: 'jane.smith@wings.com',
                phone: '9876543211',
                role: 'manager',
                status: 'active',
                createdAt: now,
                updatedAt: now
            },
            {
                username: 'user1',
                firstName: 'Bob',
                lastName: 'Johnson',
                email: 'bob.johnson@wings.com',
                phone: '9876543212',
                role: 'user',
                status: 'active',
                createdAt: now,
                updatedAt: now
            }
        ], {});
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete('users', {
            email: {
                [Sequelize.Op.in]: [
                    'admin@wings.com',
                    'john.doe@wings.com',
                    'jane.smith@wings.com',
                    'bob.johnson@wings.com'
                ]
            }
        }, {});
    }
};
