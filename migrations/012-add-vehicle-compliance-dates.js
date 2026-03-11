'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.addColumn('vehicles', 'insuranceDate', {
            type: Sequelize.DATE,
            allowNull: true,
            comment: 'Insurance expiry date',
        });
        await queryInterface.addColumn('vehicles', 'fcDueDate', {
            type: Sequelize.DATE,
            allowNull: true,
            comment: 'Fitness Certificate due date',
        });
        await queryInterface.addColumn('vehicles', 'taxDate', {
            type: Sequelize.DATE,
            allowNull: true,
            comment: 'Tax due date',
        });
        await queryInterface.addColumn('vehicles', 'permitDate', {
            type: Sequelize.DATE,
            allowNull: true,
            comment: 'Permit expiry date',
        });
        await queryInterface.addColumn('vehicles', 'pollutionDate', {
            type: Sequelize.DATE,
            allowNull: true,
            comment: 'Pollution (PUC) certificate due date',
        });
    },

    async down(queryInterface) {
        await queryInterface.removeColumn('vehicles', 'pollutionDate');
        await queryInterface.removeColumn('vehicles', 'permitDate');
        await queryInterface.removeColumn('vehicles', 'taxDate');
        await queryInterface.removeColumn('vehicles', 'fcDueDate');
        await queryInterface.removeColumn('vehicles', 'insuranceDate');
    },
};
