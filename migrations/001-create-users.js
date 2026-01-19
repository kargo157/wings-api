'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('users', {
            id: {
                type: Sequelize.INTEGER,
                primaryKey: true,
                autoIncrement: true,
                allowNull: false
            },
            username: {
                type: Sequelize.STRING(50),
                allowNull: false,
                unique: true
            },
            firstName: {
                type: Sequelize.STRING(100),
                allowNull: false
            },
            lastName: {
                type: Sequelize.STRING(100),
                allowNull: false
            },
            email: {
                type: Sequelize.STRING(255),
                allowNull: false,
                unique: true
            },
            phone: {
                type: Sequelize.STRING(20),
                allowNull: true
            },
            role: {
                type: Sequelize.ENUM('admin', 'driver', 'manager', 'user'),
                allowNull: false,
                defaultValue: 'driver'
            },
            status: {
                type: Sequelize.ENUM('Active', 'Inactive'),
                allowNull: false,
                defaultValue: 'Active'
            },
            createdAt: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
            },
            updatedAt: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
            },
            deletedAt: {
                type: Sequelize.DATE,
                allowNull: true
            }
        });

        await queryInterface.addIndex('users', ['email'], { unique: true });
        await queryInterface.addIndex('users', ['username'], { unique: true });
        await queryInterface.addIndex('users', ['status']);
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.dropTable('users');
    }
};
