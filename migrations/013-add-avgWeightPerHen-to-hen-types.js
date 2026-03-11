'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.addColumn('hen_types', 'avgWeightPerHen', {
            type: Sequelize.DECIMAL(5, 2),
            allowNull: true,
            comment: 'Average weight per hen in kg'
        });
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.removeColumn('hen_types', 'avgWeightPerHen');
    }
};
