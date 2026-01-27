'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.addColumn('shop_orders', 'plannedWeight', {
            type: Sequelize.DECIMAL(10, 2),
            allowNull: true,
            defaultValue: 0,
        });

        // Add index for plannedWeight for better query performance
        await queryInterface.addIndex('shop_orders', ['plannedWeight']);
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.removeIndex('shop_orders', ['plannedWeight']);
        await queryInterface.removeColumn('shop_orders', 'plannedWeight');
    },
};
