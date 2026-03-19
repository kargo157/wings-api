'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        // Add rateId FK to link a Rate record to a ShopOrder
        await queryInterface.addColumn('shop_orders', 'rateId', {
            type: Sequelize.INTEGER,
            allowNull: true,
            references: { model: 'rates', key: 'id' },
            onUpdate: 'CASCADE',
            onDelete: 'SET NULL',
        });

        // Add henTypeId FK for bird weight calculation
        await queryInterface.addColumn('shop_orders', 'henTypeId', {
            type: Sequelize.INTEGER,
            allowNull: true,
            references: { model: 'hen_types', key: 'id' },
            onUpdate: 'CASCADE',
            onDelete: 'SET NULL',
        });

        // Add birdCount for weight auto-calculation (birdCount × avgWeightPerHen)
        await queryInterface.addColumn('shop_orders', 'birdCount', {
            type: Sequelize.INTEGER,
            allowNull: true,
        });

        // Change default status from 'Ordered' to 'Approve'
        await queryInterface.changeColumn('shop_orders', 'status', {
            type: Sequelize.STRING,
            allowNull: false,
            defaultValue: 'Approve',
        });

        // Add indexes
        await queryInterface.addIndex('shop_orders', ['rateId'], { name: 'shop_orders_rate_id_idx' });
        await queryInterface.addIndex('shop_orders', ['henTypeId'], { name: 'shop_orders_hen_type_id_idx' });
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.removeIndex('shop_orders', 'shop_orders_rate_id_idx');
        await queryInterface.removeIndex('shop_orders', 'shop_orders_hen_type_id_idx');
        await queryInterface.removeColumn('shop_orders', 'rateId');
        await queryInterface.removeColumn('shop_orders', 'henTypeId');
        await queryInterface.removeColumn('shop_orders', 'birdCount');
        await queryInterface.changeColumn('shop_orders', 'status', {
            type: Sequelize.STRING,
            allowNull: false,
            defaultValue: 'Ordered',
        });
    },
};
