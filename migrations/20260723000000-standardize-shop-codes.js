'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        // Get all shops and update their codes to standardized SH001, SH002, etc.
        const shops = await queryInterface.sequelize.query(
            'SELECT id FROM shops ORDER BY id ASC',
            { type: Sequelize.QueryTypes.SELECT }
        );

        for (let i = 0; i < shops.length; i++) {
            const shopId = shops[i].id;
            const newCode = `SH${String(shopId).padStart(3, '0')}`;

            await queryInterface.sequelize.query(
                `UPDATE shops SET code = ? WHERE id = ?`,
                {
                    replacements: [newCode, shopId],
                    type: Sequelize.QueryTypes.UPDATE
                }
            );
        }

        console.log(`✓ Updated ${shops.length} shop codes to standardized format (SH001, SH002, etc.)`);
    },

    async down(queryInterface, Sequelize) {
        // Rollback: restore original codes (this is a simplified rollback)
        // In a real scenario, you might want to store original codes before the migration
        console.log('⚠ Rollback: Shop codes have been standardized. Manual restoration may be required.');
    }
};
