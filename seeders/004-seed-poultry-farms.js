'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        const now = new Date();
        await queryInterface.bulkInsert('poultry_farms', [
            {
                code: 'PF001',
                name: 'Green Valley Poultry Farm',
                location: 'Kengeri, Bangalore Rural',
                owner: 'Ramesh Gowda',
                pointOfContactName: 'Suresh Kumar',
                pointOfContactPhone: '9876543220',
                phone: '9876543221',
                status: 'Active',
                createdAt: now,
                updatedAt: now
            },
            {
                code: 'PF002',
                name: 'Sunrise Hen Farm',
                location: 'Nelamangala, Bangalore',
                owner: 'Lakshmi Devi',
                pointOfContactName: 'Venkatesh',
                pointOfContactPhone: '9876543222',
                phone: '9876543223',
                status: 'Active',
                createdAt: now,
                updatedAt: now
            },
            {
                code: 'PF003',
                name: 'Royal Poultry Estate',
                location: 'Doddaballapur, Karnataka',
                owner: 'Manjunath Reddy',
                pointOfContactName: 'Rajesh',
                pointOfContactPhone: '9876543224',
                phone: '9876543225',
                status: 'Active',
                createdAt: now,
                updatedAt: now
            },
            {
                code: 'PF004',
                name: 'Pearl Hen Farm',
                location: 'Hoskote, Bangalore',
                owner: 'Kavitha Sharma',
                pointOfContactName: 'Pradeep',
                pointOfContactPhone: '9876543226',
                phone: '9876543227',
                status: 'Active',
                createdAt: now,
                updatedAt: now
            },
            {
                code: 'PF005',
                name: 'Golden Feather Poultry',
                location: 'Devanahalli, Bangalore',
                owner: 'Krishna Murthy',
                pointOfContactName: 'Ravi Kumar',
                pointOfContactPhone: '9876543228',
                phone: '9876543229',
                status: 'Active',
                createdAt: now,
                updatedAt: now
            },
            {
                code: 'PF006',
                name: 'Fresh Farm Poultry',
                location: 'Magadi Road, Bangalore',
                owner: 'Shivakumar',
                pointOfContactName: 'Naveen',
                pointOfContactPhone: '9876543230',
                phone: '9876543231',
                status: 'Active',
                createdAt: now,
                updatedAt: now
            },
            {
                code: 'PF007',
                name: 'Heritage Poultry Farm',
                location: 'Tumkur Road, Karnataka',
                owner: 'Geetha Bai',
                pointOfContactName: 'Mahesh',
                pointOfContactPhone: '9876543232',
                phone: '9876543233',
                status: 'Inactive',
                createdAt: now,
                updatedAt: now
            },
            {
                code: 'PF008',
                name: 'Natural Hen Farm',
                location: 'Mysore Road, Bangalore',
                owner: 'Nagaraj',
                pointOfContactName: 'Srinivas',
                pointOfContactPhone: '9876543234',
                phone: '9876543235',
                status: 'Active',
                createdAt: now,
                updatedAt: now
            }
        ]);
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete('poultry_farms', null, {});
    }
};
