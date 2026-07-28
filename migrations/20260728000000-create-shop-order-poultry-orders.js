'use strict';

/**
 * Join table linking a ShopOrder to the PoultryOrders that supplied its birds.
 *
 * A poultry order carries exactly one hen type, so a shop order that contains
 * several hen types needs one link per type. shop_orders.poultryOrderCode is
 * retained as the *primary* link (see isPrimary below) so every existing query,
 * report, delivery-summary grouping and expense mapping keeps working.
 */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('shop_order_poultry_orders', {
            id: {
                type: Sequelize.INTEGER,
                primaryKey: true,
                autoIncrement: true,
                allowNull: false,
            },
            shopOrderId: {
                type: Sequelize.UUID,
                allowNull: false,
                references: {
                    model: 'shop_orders',
                    key: 'orderId',
                },
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE',
            },
            poultryOrderId: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: 'poultry_orders',
                    key: 'id',
                },
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE',
            },
            // Denormalized from poultry_orders for fast grouping/reads, in the
            // same style as delivery_expenses.poultryOrderCode.
            poultryOrderCode: {
                type: Sequelize.STRING(100),
                allowNull: false,
            },
            // Always copied from the poultry order — never taken from user input.
            henTypeId: {
                type: Sequelize.INTEGER,
                allowNull: true,
                references: {
                    model: 'hen_types',
                    key: 'id',
                },
                onUpdate: 'CASCADE',
                onDelete: 'SET NULL',
            },
            birdCount: {
                type: Sequelize.INTEGER,
                allowNull: true,
            },
            weightKg: {
                type: Sequelize.DECIMAL(10, 2),
                allowNull: true,
            },
            // Exactly one link per shop order is primary; it mirrors into
            // shop_orders.poultryOrderCode.
            isPrimary: {
                type: Sequelize.BOOLEAN,
                allowNull: false,
                defaultValue: false,
            },
            createdAt: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
            },
            updatedAt: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
            },
        });

        await queryInterface.addIndex('shop_order_poultry_orders', ['shopOrderId'], {
            name: 'shop_order_poultry_orders_shop_order_id',
        });
        await queryInterface.addIndex('shop_order_poultry_orders', ['poultryOrderId'], {
            name: 'shop_order_poultry_orders_poultry_order_id',
        });
        await queryInterface.addIndex('shop_order_poultry_orders', ['poultryOrderCode'], {
            name: 'shop_order_poultry_orders_poultry_order_code',
        });
        await queryInterface.addIndex('shop_order_poultry_orders', ['shopOrderId', 'poultryOrderId'], {
            unique: true,
            name: 'shop_order_poultry_orders_unique_pair',
        });

        // Backfill: every shop order that already carries a poultryOrderCode
        // becomes a single primary link, so existing rows behave identically.
        await queryInterface.sequelize.query(`
            INSERT INTO shop_order_poultry_orders
                ("shopOrderId", "poultryOrderId", "poultryOrderCode", "henTypeId", "isPrimary", "createdAt", "updatedAt")
            SELECT so."orderId", po."id", po."poultryOrderCode", po."henTypeId", true, NOW(), NOW()
            FROM shop_orders so
            JOIN poultry_orders po ON po."poultryOrderCode" = so."poultryOrderCode"
            WHERE so."poultryOrderCode" IS NOT NULL
              AND so."deletedAt" IS NULL
            ON CONFLICT DO NOTHING
        `);
    },

    async down(queryInterface) {
        await queryInterface.dropTable('shop_order_poultry_orders');
    },
};
