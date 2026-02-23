'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        const now = new Date();
        await queryInterface.bulkInsert('shops', [
            {
                code: 'SH001',
                name: 'Fresh Chicken Center',
                owner: 'Mohan Kumar',
                phoneNumber: '9876543240',
                location: 'Jayanagar, Bangalore',
                status: 'Active',
                discountPrice: 5.00,
                createdAt: now,
                updatedAt: now,
                deletedAt: null
            },
            {
                code: 'SH002',
                name: 'City Poultry Mart',
                owner: 'Anita Devi',
                phoneNumber: '9876543241',
                location: 'Marathahalli, Bangalore',
                status: 'Active',
                discountPrice: 3.50,
                createdAt: now,
                updatedAt: now,
                deletedAt: null
            },
            {
                code: 'SH003',
                name: 'Royal Chicken Shop',
                owner: 'Prakash Reddy',
                phoneNumber: '9876543242',
                location: 'Koramangala, Bangalore',
                status: 'Active',
                discountPrice: 4.00,
                createdAt: now,
                updatedAt: now,
                deletedAt: null
            },
            {
                code: 'SH004',
                name: 'Golden Hen Store',
                owner: 'Sunitha Rao',
                phoneNumber: '9876543243',
                location: 'Indiranagar, Bangalore',
                status: 'Active',
                discountPrice: 6.00,
                createdAt: now,
                updatedAt: now,
                deletedAt: null
            },
            {
                code: 'SH005',
                name: 'Farm Fresh Poultry',
                owner: 'Ravi Shankar',
                phoneNumber: '9876543244',
                location: 'Whitefield, Bangalore',
                status: 'Active',
                discountPrice: 2.50,
                createdAt: now,
                updatedAt: now,
                deletedAt: null
            },
            {
                code: 'SH006',
                name: 'Quality Chicken Hub',
                owner: 'Deepa Shetty',
                phoneNumber: '9876543245',
                location: 'HSR Layout, Bangalore',
                status: 'Active',
                discountPrice: 5.50,
                createdAt: now,
                updatedAt: now,
                deletedAt: null
            },
            {
                code: 'SH007',
                name: 'Premium Poultry Shop',
                owner: 'Nagesh Patil',
                phoneNumber: '9876543246',
                location: 'BTM Layout, Bangalore',
                status: 'Active',
                discountPrice: 4.50,
                createdAt: now,
                updatedAt: now,
                deletedAt: null
            },
            {
                code: 'SH008',
                name: 'Metro Chicken Center',
                owner: 'Suma Hegde',
                phoneNumber: '9876543247',
                location: 'Rajajinagar, Bangalore',
                status: 'Active',
                discountPrice: 3.00,
                createdAt: now,
                updatedAt: now,
                deletedAt: null
            },
            {
                code: 'SH009',
                name: 'Happy Hen Shop',
                owner: 'Krishnan Nair',
                phoneNumber: '9876543248',
                location: 'Malleshwaram, Bangalore',
                status: 'Inactive',
                discountPrice: 0.00,
                createdAt: now,
                updatedAt: now,
                deletedAt: null
            },
            {
                code: 'SH010',
                name: 'Natural Poultry Store',
                owner: 'Radha Krishna',
                phoneNumber: '9876543249',
                location: 'JP Nagar, Bangalore',
                status: 'Active',
                discountPrice: 7.00,
                createdAt: now,
                updatedAt: now,
                deletedAt: null
            },
            {
                code: 'SH011',
                name: 'Fresh Choice Chicken',
                owner: 'Vinod Kumar',
                phoneNumber: '9876543250',
                location: 'Electronic City, Bangalore',
                status: 'Active',
                discountPrice: 4.00,
                createdAt: now,
                updatedAt: now,
                deletedAt: null
            },
            {
                code: 'SH012',
                name: 'Daily Fresh Poultry',
                owner: 'Manjula Gowda',
                phoneNumber: '9876543251',
                location: 'Yelahanka, Bangalore',
                status: 'Active',
                discountPrice: 5.00,
                createdAt: now,
                updatedAt: now,
                deletedAt: null
            }
        ]);
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete('shops', null, {});
    }
};
