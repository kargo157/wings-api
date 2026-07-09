'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('driver_settlements', {
            id: {
                type: Sequelize.UUID,
                defaultValue: Sequelize.literal('gen_random_uuid()'),
                primaryKey: true,
                allowNull: false,
            },
            driverId: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: 'users',
                    key: 'id',
                },
                onUpdate: 'CASCADE',
                onDelete: 'RESTRICT',
            },
            settlementDate: {
                type: Sequelize.DATEONLY,
                allowNull: false,
                defaultValue: Sequelize.literal('CURRENT_DATE'),
            },
            amountSettled: {
                type: Sequelize.DECIMAL(12, 2),
                allowNull: false,
            },
            notes: {
                type: Sequelize.TEXT,
                allowNull: true,
            },
            createdAt: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
            },
            updatedAt: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
            },
        });

        await queryInterface.addIndex('driver_settlements', ['driverId']);
        await queryInterface.addIndex('driver_settlements', ['settlementDate']);
    },

    async down(queryInterface) {
        await queryInterface.dropTable('driver_settlements');
    },
};
