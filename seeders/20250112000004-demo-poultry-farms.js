'use strict';

/**
 * Seeder: Demo Poultry Farms
 * Creates demo poultry farm data
 */

module.exports = {
    async up(queryInterface, Sequelize) {
        const now = new Date();

        await queryInterface.bulkInsert('poultry_farms', [
            {
                code: 'PF001',
                name: 'Green Valley Poultry',
                location: 'Coimbatore, Tamil Nadu',
                owner: 'Rajesh Kumar',
                pointOfContactName: 'Suresh Kumar',
                pointOfContactPhone: '9876501234',
                phone: '04222123456',
                status: 'active',
                createdAt: now,
                updatedAt: now
            },
            {
                code: 'PF002',
                name: 'Sunrise Farms',
                location: 'Namakkal, Tamil Nadu',
                owner: 'Venkatesh Rao',
                pointOfContactName: 'Ramesh Babu',
                pointOfContactPhone: '9876502345',
                phone: '04287234567',
                status: 'active',
                createdAt: now,
                updatedAt: now
            },
            {
                code: 'PF003',
                name: 'Tamil Nadu Poultry Corporation',
                location: 'Chennai, Tamil Nadu',
                owner: 'Government of Tamil Nadu',
                pointOfContactName: 'Dr. Anand',
                pointOfContactPhone: '9876503456',
                phone: '04443456789',
                status: 'active',
                createdAt: now,
                updatedAt: now
            },
            {
                code: 'PF004',
                name: 'Golden Eggs Farm',
                location: 'Erode, Tamil Nadu',
                owner: 'Murugan Swamy',
                pointOfContactName: 'Karthik M',
                pointOfContactPhone: '9876504567',
                phone: '04244567890',
                status: 'active',
                createdAt: now,
                updatedAt: now
            },
            {
                code: 'PF005',
                name: 'Heritage Poultry',
                location: 'Salem, Tamil Nadu',
                owner: 'Lakshmi Narayanan',
                pointOfContactName: 'Priya Devi',
                pointOfContactPhone: '9876505678',
                phone: '04275678901',
                status: 'inactive',
                createdAt: now,
                updatedAt: now
            }
        ], {});
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete('poultry_farms', {
            code: {
                [Sequelize.Op.in]: ['PF001', 'PF002', 'PF003', 'PF004', 'PF005']
            }
        }, {});
    }
};
