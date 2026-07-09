'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.addColumn('shops', 'phone', {
            type: Sequelize.STRING(20),
            allowNull: true,
        });
        await queryInterface.addColumn('shops', 'openingBalance', {
            type: Sequelize.DECIMAL(12, 2),
            allowNull: false,
            defaultValue: 0,
        });
        await queryInterface.addColumn('shops', 'creditLimit', {
            type: Sequelize.DECIMAL(12, 2),
            allowNull: true,
        });
    },

    async down(queryInterface) {
        await queryInterface.removeColumn('shops', 'phone');
        await queryInterface.removeColumn('shops', 'openingBalance');
        await queryInterface.removeColumn('shops', 'creditLimit');
    },
};
