'use strict';

/**
 * Migration: 009-create-collections
 *
 * Creates a dedicated `collections` table to track all payment collections
 * made by collection agents from shops or vehicle drivers.
 *
 * Relationships:
 *   - orderId      → shop_orders.orderId  (which order this payment is for)
 *   - shopId       → shops.id             (the shop the order belongs to)
 *   - collectedById→ users.id             (the collection agent who collected)
 *   - vehicleId    → vehicles.id          (if collected from a vehicle driver)
 *
 * A single shop_order can have multiple collection records (partial payments).
 * The `source` field indicates whether the payment was collected from the
 * Shop directly or from the Vehicle driver.
 */

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('collections', {
            id: {
                type: Sequelize.UUID,
                defaultValue: Sequelize.UUIDV4,
                primaryKey: true,
                allowNull: false,
            },

            // --- Core References ---

            orderId: {
                type: Sequelize.UUID,
                allowNull: false,
                references: {
                    model: 'shop_orders',
                    key: 'orderId',
                },
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE',
                comment: 'The shop order this collection belongs to',
            },

            shopId: {
                type: Sequelize.INTEGER,
                allowNull: true,
                references: {
                    model: 'shops',
                    key: 'id',
                },
                onUpdate: 'CASCADE',
                onDelete: 'SET NULL',
                comment: 'The shop the payment was collected from',
            },

            // --- Collection Agent ---

            collectedById: {
                type: Sequelize.INTEGER,
                allowNull: true,
                references: {
                    model: 'users',
                    key: 'id',
                },
                onUpdate: 'CASCADE',
                onDelete: 'SET NULL',
                comment: 'User (collection agent) who collected this payment',
            },

            // --- Vehicle Reference (when collected from driver) ---

            vehicleId: {
                type: Sequelize.INTEGER,
                allowNull: true,
                references: {
                    model: 'vehicles',
                    key: 'id',
                },
                onUpdate: 'CASCADE',
                onDelete: 'SET NULL',
                comment: 'Vehicle whose driver handed over the collection',
            },

            // --- Payment Details ---

            amountCollected: {
                type: Sequelize.DECIMAL(10, 2),
                allowNull: false,
                defaultValue: 0.00,
                comment: 'Amount actually collected in this transaction',
            },

            paymentMode: {
                type: Sequelize.ENUM('Cash', 'UPI', 'Bank Transfer', 'Cheque', 'NEFT', 'RTGS', 'Other'),
                allowNull: false,
                defaultValue: 'Cash',
                comment: 'How the payment was made',
            },

            // --- Collection Source ---

            source: {
                type: Sequelize.ENUM('Shop', 'Vehicle'),
                allowNull: false,
                defaultValue: 'Shop',
                comment: 'Shop = collected directly from shop, Vehicle = collected from vehicle driver',
            },

            // --- Status ---

            status: {
                type: Sequelize.ENUM('Pending', 'Collected', 'Verified', 'Cancelled'),
                allowNull: false,
                defaultValue: 'Collected',
                comment: 'Collected=received, Verified=confirmed by manager, Cancelled=reversed',
            },

            // --- Additional Info ---

            collectedAt: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
                comment: 'When the collection was made',
            },

            notes: {
                type: Sequelize.TEXT,
                allowNull: true,
                comment: 'Any remarks about this collection',
            },

            referenceNumber: {
                type: Sequelize.STRING(100),
                allowNull: true,
                comment: 'Cheque number, UPI transaction ID, bank ref, etc.',
            },

            // --- Audit Timestamps ---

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

        // Indexes for fast lookups
        await queryInterface.addIndex('collections', ['orderId']);
        await queryInterface.addIndex('collections', ['shopId']);
        await queryInterface.addIndex('collections', ['collectedById']);
        await queryInterface.addIndex('collections', ['vehicleId']);
        await queryInterface.addIndex('collections', ['status']);
        await queryInterface.addIndex('collections', ['source']);
        await queryInterface.addIndex('collections', ['collectedAt']);

        // Composite index — most common query: all collections for a shop
        await queryInterface.addIndex('collections', ['shopId', 'status']);
        // Composite index — all collections for an order
        await queryInterface.addIndex('collections', ['orderId', 'status']);
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.dropTable('collections');
    },
};
