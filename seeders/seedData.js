require('dotenv').config();
const {
    sequelize,
    User,
    Vehicle,
    Shop,
    ShopOrder,
    ShopOrderDetail,
    HenType,
    PoultryFarm
} = require('../models');

// --- Helpers ---
const getRandomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const getRandomItem = (arr) => arr[Math.floor(Math.random() * arr.length)];
const getRandomDate = (start, end) => new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));

// --- Constants / Source Lists ---
const HEN_TYPES = [
    { code: 'broiler', name: 'Broiler', desc: 'Meat chicken' },
    { code: 'layer', name: 'Layer', desc: 'Egg laying chicken' },
    { code: 'country', name: 'Country Hen', desc: 'Nati Koli' },
    { code: 'lingapuram', name: 'Lingapuram', desc: 'Premium breed' },
    { code: 'kroiler', name: 'Kroiler', desc: 'Hybrid breed' }
];

const LOCATIONS = ['Bangalore', 'Mysore', 'Hassan', 'Tumkur', 'Mandya', 'Kolar'];
const SHOP_NAMES = ['Fresh Meat Mart', 'Chicken Center', 'Daily Proteins', 'Quality Cuts', 'Farm Fresh', 'City Meat Shop', 'Corner Chicken', 'Protein Hub'];
const PAYMENT_METHODS = ['Cash', 'UPI', 'Bank Transfer', 'Credit Card'];
const STATUSES = ['Pending', 'Confirmed', 'In Transit', 'Delivered', 'Cancelled'];

const seedDatabase = async () => {
    try {
        console.log('Starting dynamic database seeding...');

        // Sync database (force: true will drop existing tables)
        await sequelize.sync({ force: true });
        console.log('✓ Database clean sync completed');

        // 1. Create Hen Types
        const createdHenTypes = await HenType.bulkCreate(HEN_TYPES.map(h => ({
            code: h.code,
            name: h.name,
            description: h.desc
        })));
        console.log(`✓ Created ${createdHenTypes.length} Hen Types`);

        // 2. Create Poultry Farms
        const farms = [];
        for (let i = 1; i <= 3; i++) {
            farms.push({
                code: `PF${100 + i}`,
                name: `Farm ${LOCATIONS[i % LOCATIONS.length]}`,
                location: LOCATIONS[i % LOCATIONS.length],
                owner: `Farmer ${i}`,
                pointOfContactName: `Manager ${i}`,
                pointOfContactPhone: `98765432${i.toString().padStart(2, '0')}`,
                phone: `080-123456${i.toString().padStart(2, '0')}`,
                status: 'active'
            });
        }
        await PoultryFarm.bulkCreate(farms);
        console.log(`✓ Created ${farms.length} Poultry Farms`);

        // 3. Create Vehicles
        const vehiclesData = [];
        for (let i = 1; i <= 10; i++) {
            vehiclesData.push({
                vehicleId: `V${1000 + i}`, // String ID as per model update
                registrationNumber: `KA-${getRandomInt(10, 80)}-${String.fromCharCode(65 + getRandomInt(0, 25))}${String.fromCharCode(65 + getRandomInt(0, 25))}-${getRandomInt(1000, 9999)}`,
                vehicleType: getRandomItem(['Truck', 'Pickup', 'Van']),
                make: getRandomItem(['Tata', 'Ashok Leyland', 'Mahindra']),
                model: getRandomItem(['Ace', 'Dost', 'Bolero']),
                henCapacity: getRandomInt(500, 2000),
                status: getRandomItem(['available', 'in-use', 'maintenance'])
            });
        }
        const createdVehicles = await Vehicle.bulkCreate(vehiclesData);
        console.log(`✓ Created ${vehiclesData.length} Vehicles`);

        // 4. Create Shops
        const shopsData = [];
        for (let i = 1; i <= 20; i++) {
            shopsData.push({
                code: `SH${1000 + i}`,
                name: `${getRandomItem(SHOP_NAMES)} ${i}`,
                owner: `Owner ${i}`,
                phoneNumber: `998877${getRandomInt(1000, 9999)}`,
                location: getRandomItem(LOCATIONS),
                status: 'active'
            });
        }
        const createdShops = await Shop.bulkCreate(shopsData);
        console.log(`✓ Created ${shopsData.length} Shops`);

        // 5. Create Orders (Dynamic)
        const ordersToCreate = 50;
        console.log(`... Generating ${ordersToCreate} dynamic orders`);

        // Get updated ShopOrder with Delivery model
        const { Delivery: DeliveryModel } = require('../models');

        for (let i = 1; i <= ordersToCreate; i++) {
            const shop = getRandomItem(createdShops);
            const status = getRandomItem(STATUSES);
            const vehicle = status === 'Pending' ? null : getRandomItem(createdVehicles); // Assign vehicle only if active
            const orderDate = getRandomDate(new Date('2025-01-01'), new Date('2025-12-31'));
            const scheduledDate = new Date(orderDate);
            scheduledDate.setDate(orderDate.getDate() + 1); // Deliver next day

            // Construct Delivery Data
            let deliveryId = null;
            if (['Delivered', 'In Transit'].includes(status)) {
                const henDeliveries = [];
                const numItems = getRandomInt(1, 3);
                for (let j = 0; j < numItems; j++) {
                    const type = getRandomItem(HEN_TYPES).code;
                    const qty = getRandomInt(50, 300);
                    henDeliveries.push({
                        henType: type,
                        quantity: qty,
                        totalWeightKg: Math.round(qty * getRandomItem([1.5, 2.0, 2.5]))
                    });
                }

                const delivery = await DeliveryModel.create({
                    henDeliveries: henDeliveries,
                    amountReceived: getRandomInt(5000, 50000),
                    paymentMethod: getRandomItem(PAYMENT_METHODS),
                    deliveryDate: status === 'Delivered' ? scheduledDate : null,
                    status: status === 'Delivered' ? 'Completed' : 'Pending'
                });
                deliveryId = delivery.id;
            }

            // Generate orderCode manually for seeding since we bypass controller
            const orderCount = await ShopOrder.count({ where: { shopCode: shop.code }, paranoid: false });
            const orderCode = `${shop.code}-${orderCount + 1}`;

            const order = await ShopOrder.create({
                shopName: shop.name,
                shopCode: shop.code,
                orderCode: orderCode,
                status: status,
                orderDate: orderDate,
                scheduledDeliveryDate: scheduledDate,
                assignedVehicleId: vehicle ? vehicle.vehicleId : null,
                shopId: shop.id,
                deliveryId: deliveryId
            });

            // Create Order Details (Line Items requested by shop)
            const detailsCount = getRandomInt(1, 3);
            for (let k = 0; k < detailsCount; k++) {
                await ShopOrderDetail.create({
                    orderId: order.orderId,
                    henType: getRandomItem(HEN_TYPES).code,
                    birdCount: getRandomInt(50, 500),
                    weightKg: null // Or random weight
                });
            }
        }
        console.log(`✓ Successfully seeded ${ordersToCreate} Orders`);

        // 6. Create Users
        await User.create({
            username: 'admin',
            firstName: 'System',
            lastName: 'Admin',
            email: 'admin@wings.com',
            role: 'admin',
            status: 'active' // Ensure this matches enum
        });

        // Create random users
        const roles = ['driver', 'manager', 'user'];
        for (let i = 0; i < 5; i++) {
            await User.create({
                username: `user${i + 1}`,
                firstName: `User`,
                lastName: `${i + 1}`,
                email: `user${i + 1}@wings.com`,
                role: getRandomItem(roles),
                status: 'active'
            });
        }
        console.log('✓ Created Users');

        console.log('\n✓ Dynamic Data Seeding Completed Successfully!');
        await sequelize.close();

    } catch (error) {
        console.error('✗ Error seeding database:', error);
        process.exit(1);
    }
};

seedDatabase();
