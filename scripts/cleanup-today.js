const sequelize = require('../config/database');
const { ShopOrder, PoultryOrder, Delivery, Collection, DeliveryExpense } = require('../models');

const cleanupToday = async () => {
    try {
        const today = new Date('2026-07-16');
        const tomorrow = new Date('2026-07-17');

        console.log(`🗑️  Starting cleanup for date: ${today.toISOString().split('T')[0]}`);

        // Step 1: Get all shop orders for today
        const shopOrders = await ShopOrder.findAll({
            where: sequelize.where(
                sequelize.fn('DATE', sequelize.col('orderDate')),
                '=',
                sequelize.fn('DATE', today)
            )
        });

        // Step 2: Get all poultry orders for today
        const poultryOrders = await PoultryOrder.findAll({
            where: sequelize.where(
                sequelize.fn('DATE', sequelize.col('date')),
                '=',
                sequelize.fn('DATE', today)
            )
        });

        // Step 3: Get all deliveries for today
        const deliveries = await Delivery.findAll({
            where: sequelize.where(
                sequelize.fn('DATE', sequelize.col('deliveryDate')),
                '=',
                sequelize.fn('DATE', today)
            )
        });

        console.log(`Found: ${shopOrders.length} shop orders, ${poultryOrders.length} poultry orders, ${deliveries.length} deliveries`);

        // Delete in correct order (respecting foreign keys):
        // 1. DeliveryExpense (depends on Delivery)
        // 2. Collection (depends on ShopOrder)
        // 3. Delivery (depends on ShopOrder and PoultryOrder)
        // 4. ShopOrder
        // 5. PoultryOrder

        let deletedCount = 0;

        // Delete delivery expenses linked to today's poultry orders
        if (poultryOrders.length > 0) {
            const poultryOrderIds = poultryOrders.map(po => po.id);
            const deleted = await DeliveryExpense.destroy({
                where: { poultryOrderId: poultryOrderIds },
                force: true
            });
            console.log(`✓ Deleted ${deleted} delivery expenses`);
            deletedCount += deleted;
        }

        // Delete collections linked to today's shop orders
        if (shopOrders.length > 0) {
            const orderIds = shopOrders.map(o => o.orderId);
            const deleted = await Collection.destroy({
                where: { orderId: orderIds },
                force: true
            });
            console.log(`✓ Deleted ${deleted} collections`);
            deletedCount += deleted;
        }

        // Delete deliveries for today
        if (deliveries.length > 0) {
            const deleted = await Delivery.destroy({
                where: sequelize.where(
                    sequelize.fn('DATE', sequelize.col('deliveryDate')),
                    '=',
                    sequelize.fn('DATE', today)
                ),
                force: true
            });
            console.log(`✓ Deleted ${deleted} deliveries`);
            deletedCount += deleted;
        }

        // Delete shop orders for today
        if (shopOrders.length > 0) {
            const deleted = await ShopOrder.destroy({
                where: sequelize.where(
                    sequelize.fn('DATE', sequelize.col('orderDate')),
                    '=',
                    sequelize.fn('DATE', today)
                ),
                force: true
            });
            console.log(`✓ Deleted ${deleted} shop orders`);
            deletedCount += deleted;
        }

        // Delete poultry orders for today
        if (poultryOrders.length > 0) {
            const deleted = await PoultryOrder.destroy({
                where: sequelize.where(
                    sequelize.fn('DATE', sequelize.col('date')),
                    '=',
                    sequelize.fn('DATE', today)
                ),
                force: true
            });
            console.log(`✓ Deleted ${deleted} poultry orders`);
            deletedCount += deleted;
        }

        console.log(`\n✅ Cleanup complete! Total records deleted: ${deletedCount}`);
        process.exit(0);
    } catch (error) {
        console.error('❌ Cleanup failed:', error.message);
        process.exit(1);
    }
};

cleanupToday();
