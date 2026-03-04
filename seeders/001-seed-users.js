'use strict';

// Seed 001 — Users
// 2 Admins | 2 Collection Agents (manager role) | 5 Drivers

module.exports = {
    async up(queryInterface, Sequelize) {
        const now = new Date();
        await queryInterface.bulkInsert('users', [
            // Admins
            { username: 'admin1', firstName: 'Arjun', lastName: 'Sharma', email: 'admin1@wings.com', phone: '9100000001', role: 'admin', status: 'Active', createdAt: now, updatedAt: now },
            { username: 'admin2', firstName: 'Priya', lastName: 'Nair', email: 'admin2@wings.com', phone: '9100000002', role: 'admin', status: 'Active', createdAt: now, updatedAt: now },
            // Collection Agents
            { username: 'agent1', firstName: 'Kiran', lastName: 'Rao', email: 'agent1@wings.com', phone: '9100000003', role: 'manager', status: 'Active', createdAt: now, updatedAt: now },
            { username: 'agent2', firstName: 'Meena', lastName: 'Iyer', email: 'agent2@wings.com', phone: '9100000004', role: 'manager', status: 'Active', createdAt: now, updatedAt: now },
            // Drivers
            { username: 'driver1', firstName: 'Ravi', lastName: 'Kumar', email: 'driver1@wings.com', phone: '9100000005', role: 'driver', status: 'Active', createdAt: now, updatedAt: now },
            { username: 'driver2', firstName: 'Suresh', lastName: 'Patel', email: 'driver2@wings.com', phone: '9100000006', role: 'driver', status: 'Active', createdAt: now, updatedAt: now },
            { username: 'driver3', firstName: 'Dinesh', lastName: 'Verma', email: 'driver3@wings.com', phone: '9100000007', role: 'driver', status: 'Active', createdAt: now, updatedAt: now },
            { username: 'driver4', firstName: 'Manoj', lastName: 'Singh', email: 'driver4@wings.com', phone: '9100000008', role: 'driver', status: 'Active', createdAt: now, updatedAt: now },
            { username: 'driver5', firstName: 'Anil', lastName: 'Yadav', email: 'driver5@wings.com', phone: '9100000009', role: 'driver', status: 'Active', createdAt: now, updatedAt: now }
        ]);
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete('users', null, {});
    }
};
