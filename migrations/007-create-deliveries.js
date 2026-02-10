'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('deliveries', {
            id: {
                type: Sequelize.UUID,
                defaultValue: Sequelize.UUIDV4,
                primaryKey: true,
                allowNull: false
            },
            orderId: {
                type: Sequelize.UUID,
                allowNull: true,
                references: {
                    model: 'shop_orders',
                    key: 'orderId'
                },
                onUpdate: 'CASCADE',
                onDelete: 'SET NULL'
            },
            henDeliveries: {
                type: Sequelize.JSON,
                allowNull: true,
                defaultValue: '[]'
            },
            amountReceived: {
                type: Sequelize.DECIMAL(10, 2),
                allowNull: true,
                defaultValue: 0.00
            },
            paymentMethod: {
                type: Sequelize.STRING(50),
                allowNull: true
            },
            deliveryDate: {
                type: Sequelize.DATE,
                allowNull: true,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
            },
            status: {
                type: Sequelize.STRING(50),
                allowNull: false,
                defaultValue: 'Completed'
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
            }
        });

        await queryInterface.addIndex('deliveries', ['status']);
        await queryInterface.addIndex('deliveries', ['deliveryDate']);
        await queryInterface.addIndex('deliveries', ['orderId']);
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.dropTable('deliveries');
    }
};
