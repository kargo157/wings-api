const fs = require('fs');

// 1. MIGRATION
let migration = fs.readFileSync('migrations/009-create-collections.js', 'utf8');
migration = migration.replace(/\s*orderId: \{[\s\S]*?\},/g, '');
migration = migration.replace(/shopId: \{\s*type: Sequelize\.INTEGER,\s*allowNull: true,/g, "shopId: {\n                type: Sequelize.INTEGER,\n                allowNull: false,");
migration = migration.replace(/\s*await queryInterface\.addIndex\('collections', \['orderId'\]\);/g, '');
migration = migration.replace(/\s*await queryInterface\.addIndex\('collections', \['orderId', 'status'\]\);/g, '');
fs.writeFileSync('migrations/009-create-collections.js', migration);

// 2. MODEL
let model = fs.readFileSync('models/Collection.js', 'utf8');
model = model.replace(/\s*\/\/ FK: which shop order this collection is for\s*orderId: \{[\s\S]*?\},/g, '');
model = model.replace(/shopId: \{\s*type: DataTypes\.INTEGER,\s*allowNull: true,/g, "shopId: {\n        type: DataTypes.INTEGER,\n        allowNull: false,");
fs.writeFileSync('models/Collection.js', model);

// 3. INDEX.JS MODEL
let index = fs.readFileSync('models/index.js', 'utf8');
index = index.replace(/\/\/ Collection associations[\s\S]*?\/\/ Collection -> Shop/, '// Collection -> Shop');
fs.writeFileSync('models/index.js', index);

// 4. SEEDER
let seeder = fs.readFileSync('seeders/009-seed-collection-agents-api.js', 'utf8');
seeder = seeder.replace(/\s*orderId: ORDER_IDS\[\d+\],/g, '');
fs.writeFileSync('seeders/009-seed-collection-agents-api.js', seeder);
