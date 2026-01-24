'use strict';
const bcrypt = require('bcrypt');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        const hashedPassword = await bcrypt.hash('password123', 10);
        const now = new Date();

        const users = [
            {
                username: 'admin',
                firstName: 'Admin',
                lastName: 'User',
                email: 'admin@wings.local',
                phone: '1234567890',
                role: 'admin',
                status: 'Active',
                password: hashedPassword,
                createdAt: now,
                updatedAt: now
            },
            {
                username: 'driver1',
                firstName: 'Driver',
                lastName: 'One',
                email: 'driver1@wings.local',
                phone: '1234567891',
                role: 'driver',
                status: 'Active',
                password: hashedPassword,
                createdAt: now,
                updatedAt: now
            },
            {
                username: 'manager1',
                firstName: 'Manager',
                lastName: 'One',
                email: 'manager1@wings.local',
                phone: '1234567892',
                role: 'manager',
                status: 'Active',
                password: hashedPassword,
                createdAt: now,
                updatedAt: now
            },
            {
                username: 'handler1',
                firstName: 'Handler',
                lastName: 'One',
                email: 'handler1@wings.local',
                phone: '1234567894',
                role: 'handler',
                status: 'Active',
                password: hashedPassword,
                createdAt: now,
                updatedAt: now
            }
        ];

        // Check if users exist to avoid unique constraint errors if re-run without clean
        const existing = await queryInterface.sequelize.query(
            "SELECT email FROM users WHERE email IN ('admin@wings.local', 'driver1@wings.local')",
            { type: queryInterface.sequelize.QueryTypes.SELECT }
        );

        if (existing.length === 0) {
            await queryInterface.bulkInsert('users', users, {});
        }
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete('users', null, {});
    }
};
