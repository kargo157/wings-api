'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.addColumn('collections', 'orderId', {
            type: Sequelize.UUID,
            allowNull: true,
            references: {
                model: 'shop_orders',
                key: 'orderId',
            },
            onUpdate: 'CASCADE',
            onDelete: 'SET NULL',
        });

        await queryInterface.addIndex('collections', ['orderId'], {
            name: 'collections_orderId_idx',
        });
    },

    async down(queryInterface) {
        await queryInterface.removeIndex('collections', 'collections_orderId_idx');
        await queryInterface.removeColumn('collections', 'orderId');
    },
};
