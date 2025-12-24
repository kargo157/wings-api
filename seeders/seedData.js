require('dotenv').config();
const {
    sequelize,
    User,
    Vehicle,
    PoultryFarm,
    HenType,
    Shop,
    ShopOrder,
    ShopOrderDetail,
    HenDelivery
} = require('../models');

const seedDatabase = async () => {
    try {
        console.log('Starting database seeding...');

        // Sync database (force: true will drop existing tables)
        await sequelize.sync({ force: true });
        console.log('✓ Database tables created');

        // Seed Users
        const users = await User.bulkCreate([
            {
                username: 'admin',
                firstName: 'Admin',
                lastName: 'User',
                email: 'admin@wings.com',
                phone: '+91-9876543210',
                role: 'admin',
                status: 'active'
            },
            {
                username: 'driver1',
                firstName: 'Ravi',
                lastName: 'Kumar',
                email: 'ravi.kumar@wings.com',
                phone: '+91-9876543211',
                role: 'driver',
                status: 'active'
            },
            {
                username: 'driver2',
                firstName: 'Suresh',
                lastName: 'Sharma',
                email: 'suresh.sharma@wings.com',
                phone: '+91-9876543212',
                role: 'driver',
                status: 'active'
            },
            {
                username: 'manager1',
                firstName: 'Priya',
                lastName: 'Singh',
                email: 'priya.singh@wings.com',
                phone: '+91-9876543213',
                role: 'manager',
                status: 'active'
            }
        ]);
        console.log(`✓ Created ${users.length} users`);

        // Seed Vehicles
        const vehicles = await Vehicle.bulkCreate([
            {
                registrationNumber: 'KA-01-AB-1234',
                vehicleType: 'truck',
                make: 'Tata',
                model: 'Ace',
                henCapacity: 500,
                status: 'available'
            },
            {
                registrationNumber: 'KA-02-CD-5678',
                vehicleType: 'van',
                make: 'Mahindra',
                model: 'Bolero',
                henCapacity: 300,
                status: 'available'
            },
            {
                registrationNumber: 'KA-03-EF-9012',
                vehicleType: 'truck',
                make: 'Ashok Leyland',
                model: 'Partner',
                henCapacity: 1000,
                status: 'in-use'
            },
            {
                registrationNumber: 'KA-04-GH-3456',
                vehicleType: 'pickup',
                make: 'Isuzu',
                model: 'D-Max',
                henCapacity: 200,
                status: 'available'
            }
        ]);
        console.log(`✓ Created ${vehicles.length} vehicles`);

        // Seed Poultry Farms
        const farms = await PoultryFarm.bulkCreate([
            {
                code: 'PF001',
                name: 'Green Valley Farms',
                location: 'Bangalore Rural',
                owner: 'Ramesh Reddy',
                pointOfContactName: 'Ramesh Reddy',
                pointOfContactPhone: '+91-9876000001',
                phone: '+91-8012345671',
                status: 'active'
            },
            {
                code: 'PF002',
                name: 'Sunrise Poultry',
                location: 'Tumkur District',
                owner: 'Lakshmi Devi',
                pointOfContactName: 'Lakshmi Devi',
                pointOfContactPhone: '+91-9876000002',
                phone: '+91-8012345672',
                status: 'active'
            },
            {
                code: 'PF003',
                name: 'Hillside Hen Farm',
                location: 'Mysore',
                owner: 'Venkatesh',
                pointOfContactName: 'Venkatesh',
                pointOfContactPhone: '+91-9876000003',
                phone: '+91-8012345673',
                status: 'active'
            }
        ]);
        console.log(`✓ Created ${farms.length} poultry farms`);

        // Seed Hen Types
        const henTypes = await HenType.bulkCreate([
            {
                code: 'BROILER',
                name: 'Broiler',
                description: 'Fast-growing chickens raised for meat production'
            },
            {
                code: 'LAYER',
                name: 'Layer',
                description: 'Chickens raised for egg production'
            },
            {
                code: 'COUNTRY',
                name: 'Country Chicken',
                description: 'Free-range indigenous chickens'
            },
            {
                code: 'KADAKNATH',
                name: 'Kadaknath',
                description: 'Black-feathered indigenous breed from Madhya Pradesh'
            }
        ]);
        console.log(`✓ Created ${henTypes.length} hen types`);

        // Seed Shops
        const shops = await Shop.bulkCreate([
            {
                code: 'SH001',
                name: 'City Fresh Mart',
                owner: 'Anand Krishnan',
                phoneNumber: '+91-9900112233',
                location: 'Jayanagar, Bangalore',
                status: 'active'
            },
            {
                code: 'SH002',
                name: 'Royal Chicken Center',
                owner: 'Mohammed Salim',
                phoneNumber: '+91-9900112234',
                location: 'Koramangala, Bangalore',
                status: 'active'
            },
            {
                code: 'SH003',
                name: 'Fresh Poultry Shop',
                owner: 'Geetha Ramesh',
                phoneNumber: '+91-9900112235',
                location: 'Indiranagar, Bangalore',
                status: 'active'
            },
            {
                code: 'SH004',
                name: 'Golden Hen Store',
                owner: 'Sunil Kumar',
                phoneNumber: '+91-9900112236',
                location: 'Whitefield, Bangalore',
                status: 'active'
            },
            {
                code: 'SH005',
                name: 'Premium Poultry',
                owner: 'Rajesh Patel',
                phoneNumber: '+91-9900112237',
                location: 'HSR Layout, Bangalore',
                status: 'active'
            }
        ]);
        console.log(`✓ Created ${shops.length} shops`);

        // Seed Shop Orders
        const orders = await ShopOrder.bulkCreate([
            {
                shopName: shops[0].name,
                shopCode: shops[0].code,
                shopId: shops[0].id,
                status: 'delivered',
                orderDate: new Date('2024-12-20'),
                scheduledDeliveryDate: new Date('2024-12-21'),
                assignedVehicleId: vehicles[2].vehicleId
            },
            {
                shopName: shops[1].name,
                shopCode: shops[1].code,
                shopId: shops[1].id,
                status: 'scheduled',
                orderDate: new Date('2024-12-23'),
                scheduledDeliveryDate: new Date('2024-12-24'),
                assignedVehicleId: vehicles[0].vehicleId
            },
            {
                shopName: shops[2].name,
                shopCode: shops[2].code,
                shopId: shops[2].id,
                status: 'pending',
                orderDate: new Date('2024-12-24'),
                scheduledDeliveryDate: new Date('2024-12-25'),
                assignedVehicleId: null
            },
            {
                shopName: shops[3].name,
                shopCode: shops[3].code,
                shopId: shops[3].id,
                status: 'in-transit',
                orderDate: new Date('2024-12-23'),
                scheduledDeliveryDate: new Date('2024-12-24'),
                assignedVehicleId: vehicles[1].vehicleId
            }
        ]);
        console.log(`✓ Created ${orders.length} shop orders`);

        // Seed Shop Order Details
        const orderDetails = await ShopOrderDetail.bulkCreate([
            // Order 1 details
            {
                orderId: orders[0].orderId,
                henType: 'BROILER',
                birdCount: 100,
                weightKg: 150.5
            },
            {
                orderId: orders[0].orderId,
                henType: 'LAYER',
                birdCount: 50,
                weightKg: 75.0
            },
            // Order 2 details
            {
                orderId: orders[1].orderId,
                henType: 'COUNTRY',
                birdCount: 80,
                weightKg: 120.0
            },
            {
                orderId: orders[1].orderId,
                henType: 'KADAKNATH',
                birdCount: 20,
                weightKg: 30.0
            },
            // Order 3 details
            {
                orderId: orders[2].orderId,
                henType: 'BROILER',
                birdCount: 150,
                weightKg: 225.0
            },
            // Order 4 details
            {
                orderId: orders[3].orderId,
                henType: 'LAYER',
                birdCount: 100,
                weightKg: 150.0
            }
        ]);
        console.log(`✓ Created ${orderDetails.length} order details`);

        // Seed Hen Deliveries (only for delivered orders)
        const deliveries = await HenDelivery.bulkCreate([
            {
                orderId: orders[0].orderId,
                henType: 'BROILER',
                quantity: 100,
                totalWeightKg: 150.5,
                amountReceived: 22575.0,
                paymentMethod: 'upi',
                deliveryDate: new Date('2024-12-21T10:30:00')
            },
            {
                orderId: orders[0].orderId,
                henType: 'LAYER',
                quantity: 50,
                totalWeightKg: 75.0,
                amountReceived: 9375.0,
                paymentMethod: 'cash',
                deliveryDate: new Date('2024-12-21T10:30:00')
            }
        ]);
        console.log(`✓ Created ${deliveries.length} delivery records`);

        console.log('\n✓ Database seeding completed successfully!');
        console.log('\nSummary:');
        console.log(`  - Users: ${users.length}`);
        console.log(`  - Vehicles: ${vehicles.length}`);
        console.log(`  - Poultry Farms: ${farms.length}`);
        console.log(`  - Hen Types: ${henTypes.length}`);
        console.log(`  - Shops: ${shops.length}`);
        console.log(`  - Shop Orders: ${orders.length}`);
        console.log(`  - Order Details: ${orderDetails.length}`);
        console.log(`  - Deliveries: ${deliveries.length}`);

        await sequelize.close();
    } catch (error) {
        console.error('✗ Error seeding database:', error);
        process.exit(1);
    }
};

seedDatabase();
