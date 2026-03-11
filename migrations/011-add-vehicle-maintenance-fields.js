'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.addColumn('vehicles', 'maintenance', {
            type: Sequelize.JSON,
            allowNull: true,
            defaultValue: [],
            comment: 'Array of maintenance records: [{date: ISO string, price: number, details: string}]'
        });

        await queryInterface.addColumn('vehicles', 'serviceDate', {
            type: Sequelize.DATE,
            allowNull: true,
            comment: 'Next scheduled service date'
        });

        await queryInterface.addColumn('vehicles', 'avgMileage', {
            type: Sequelize.DECIMAL(5, 2),
            allowNull: true,
            comment: 'Average mileage (e.g., 10.50 km/L)'
        });

        await queryInterface.addColumn('vehicles', 'diesel', {
            type: Sequelize.JSON,
            allowNull: true,
            defaultValue: [],
            comment: 'Array of diesel refill records: [{date: ISO string, amount: number}]'
        });

        // Add indexes for service date lookups
        await queryInterface.addIndex('vehicles', ['serviceDate']);
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.removeIndex('vehicles', ['serviceDate']);
        await queryInterface.removeColumn('vehicles', 'diesel');
        await queryInterface.removeColumn('vehicles', 'avgMileage');
        await queryInterface.removeColumn('vehicles', 'serviceDate');
        await queryInterface.removeColumn('vehicles', 'maintenance');
    }
};
