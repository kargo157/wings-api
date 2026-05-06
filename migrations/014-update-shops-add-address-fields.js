'use strict';

// Helper: check if a column exists in a table
async function columnExists(queryInterface, table, column) {
  const desc = await queryInterface.describeTable(table);
  return Object.prototype.hasOwnProperty.call(desc, column);
}

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    const shopsDesc = await queryInterface.describeTable('shops');

    // Remove old columns only if they still exist
    if (shopsDesc.location) await queryInterface.removeColumn('shops', 'location');
    if (shopsDesc.phoneNumber) await queryInterface.removeColumn('shops', 'phoneNumber');

    // Add new address fields only if missing
    if (!shopsDesc.zone) await queryInterface.addColumn('shops', 'zone', { type: Sequelize.STRING, allowNull: true });
    if (!shopsDesc.city) await queryInterface.addColumn('shops', 'city', { type: Sequelize.STRING, allowNull: true });
    if (!shopsDesc.district) await queryInterface.addColumn('shops', 'district', { type: Sequelize.STRING, allowNull: true });
    if (!shopsDesc.state) await queryInterface.addColumn('shops', 'state', { type: Sequelize.STRING, allowNull: true });
    if (!shopsDesc.pin_code) await queryInterface.addColumn('shops', 'pin_code', { type: Sequelize.STRING, allowNull: true });
    if (!shopsDesc.country) await queryInterface.addColumn('shops', 'country', { type: Sequelize.STRING, allowNull: true, defaultValue: 'India' });

    // Add new pricing fields only if missing
    if (!shopsDesc.additionalPrice) {
      await queryInterface.addColumn('shops', 'additionalPrice', {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
        defaultValue: 0,
      });
    }
    if (!shopsDesc.choosePrice) {
      await queryInterface.addColumn('shops', 'choosePrice', {
        type: Sequelize.ENUM('CTBTA', 'CPWA'),
        allowNull: true,
      });
    }

    const ordersDesc = await queryInterface.describeTable('shop_orders');

    // Add rateId FK only if missing
    if (!ordersDesc.rateId) {
      await queryInterface.addColumn('shop_orders', 'rateId', {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: 'rates', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      });
    }

    // Add henTypeId FK only if missing
    if (!ordersDesc.henTypeId) {
      await queryInterface.addColumn('shop_orders', 'henTypeId', {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: 'hen_types', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      });
    }

    // Add birdCount only if missing
    if (!ordersDesc.birdCount) {
      await queryInterface.addColumn('shop_orders', 'birdCount', { type: Sequelize.INTEGER, allowNull: true });
    }

    // Change default status from 'Ordered' to 'Approve'
    await queryInterface.changeColumn('shop_orders', 'status', {
      type: Sequelize.STRING,
      allowNull: false,
      defaultValue: 'Approve',
    });

    // Add indexes (ignore if already exist)
    try { await queryInterface.addIndex('shop_orders', ['rateId'], { name: 'shop_orders_rate_id_idx' }); } catch (_) { /* index may already exist */ }
    try { await queryInterface.addIndex('shop_orders', ['henTypeId'], { name: 'shop_orders_hen_type_id_idx' }); } catch (_) { /* index may already exist */ }

    // Remove avgWeightPerHen from hen_types only if it still exists
    if (await columnExists(queryInterface, 'hen_types', 'avgWeightPerHen')) {
      await queryInterface.removeColumn('hen_types', 'avgWeightPerHen');
    }
  },

  async down (queryInterface, Sequelize) {
    // Revert shop_orders changes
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

    // Remove new shop columns
    await queryInterface.removeColumn('shops', 'choosePrice');
    await queryInterface.removeColumn('shops', 'additionalPrice');
    await queryInterface.removeColumn('shops', 'country');
    await queryInterface.removeColumn('shops', 'pin_code');
    await queryInterface.removeColumn('shops', 'state');
    await queryInterface.removeColumn('shops', 'district');
    await queryInterface.removeColumn('shops', 'city');
    await queryInterface.removeColumn('shops', 'zone');

    // Restore avgWeightPerHen to hen_types
    await queryInterface.addColumn('hen_types', 'avgWeightPerHen', {
      type: Sequelize.DECIMAL(5, 2),
      allowNull: true,
    });

    // Restore old columns
    await queryInterface.addColumn('shops', 'phoneNumber', {
      type: Sequelize.STRING,
      allowNull: true,
    });

    await queryInterface.addColumn('shops', 'location', {
      type: Sequelize.STRING,
      allowNull: true,
    });
  }
};
