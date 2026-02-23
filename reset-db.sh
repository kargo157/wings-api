#!/bin/bash

echo "🗑️  Clearing database..."
npx sequelize-cli db:seed:undo:all

echo "🌱 Seeding clean data..."
npx sequelize-cli db:seed:all

echo "✅ Database reset complete!"
echo ""
echo "Seeded data:"
echo "- 6 Users (1 admin, 1 manager, 4 drivers)"
echo "- 5 Vehicles (various capacities)"
echo "- 3 Hen Types (Broiler, Layer, Country)"
echo ""
echo "Ready to add:"
echo "- Poultry Farms"
echo "- Shops"
echo "- Shop Orders"
echo "- Poultry Orders"
echo "- Deliveries"
