const fs = require('fs');
const path = require('path');

const controllerPath = path.join(__dirname, '..', 'controllers', 'deliveryController.js');
let code = fs.readFileSync(controllerPath, 'utf8');

const summaryCode = `
/**
 * Get delivery summary grouped by date and vehicle
 */
const getDeliverySummary = catchAsync(async (req, res) => {
    // We fetch all ShopOrders that have an assigned vehicle
    const shopOrders = await ShopOrder.findAll({
        where: {
            assignedVehicleId: { [sequelize.Op.not]: null }
        },
        include: [{
            model: Vehicle,
            as: 'vehicle',
            attributes: ['id', 'registrationNumber', 'vehicleType']
        }, {
             model: Delivery,
             as: 'delivery',
             attributes: ['id', 'deliveryDate']
        }],
        order: [['scheduledDeliveryDate', 'ASC']]
    });

    const groupedByDate = {};

    shopOrders.forEach(order => {
        if (!order.scheduledDeliveryDate) return;
        
        // Use YYYY-MM-DD format for grouping
        const dateKey = order.scheduledDeliveryDate.toISOString().split('T')[0];
        
        if (!groupedByDate[dateKey]) {
            groupedByDate[dateKey] = {
                date: dateKey,
                vehicles: {}
            };
        }

        const vId = order.assignedVehicleId;
        if (!groupedByDate[dateKey].vehicles[vId]) {
            groupedByDate[dateKey].vehicles[vId] = {
                vehicleId: vId,
                registrationNumber: order.vehicle ? order.vehicle.registrationNumber : 'Unknown',
                vehicleType: order.vehicle ? order.vehicle.vehicleType : 'Unknown',
                totalAssigned: 0,
                totalDelivered: 0,
                orders: []
            };
        }

        const vGroup = groupedByDate[dateKey].vehicles[vId];
        vGroup.totalAssigned += 1;
        
        const isDelivered = order.status === 'Delivered';
        if (isDelivered) {
            vGroup.totalDelivered += 1;
        }

        vGroup.orders.push({
            orderId: order.orderId,
            orderCode: order.orderCode,
            shopName: order.shopName,
            status: order.status,
            deliveredAt: order.deliveredAt,
            amount: order.amount,
            deliveryDetails: order.delivery || null
        });
    });

    // Convert map to array and calculate percentages
    const result = Object.values(groupedByDate).map(dateGroup => ({
        date: dateGroup.date,
        vehicles: Object.values(dateGroup.vehicles).map(v => ({
            ...v,
            progress: v.totalAssigned > 0 ? Math.round((v.totalDelivered / v.totalAssigned) * 100) : 0
        }))
    }));

    // Sort by date descending
    result.sort((a, b) => new Date(b.date) - new Date(a.date));

    res.status(200).json({
        success: true,
        data: result
    });
});
`;

if (!code.includes('getDeliverySummary')) {
    code = code.replace('module.exports = {', summaryCode + '\nmodule.exports = {');
    code = code.replace('module.exports = {', 'module.exports = {\n    getDeliverySummary,');
    fs.writeFileSync(controllerPath, code);
    console.log('Added getDeliverySummary to controller.');
}

// Add route
const routesPath = path.join(__dirname, '..', 'routes', 'deliveryRoutes.js');
let rCode = fs.readFileSync(routesPath, 'utf8');
if (!rCode.includes('getDeliverySummary')) {
    rCode = rCode.replace('createDelivery,', 'createDelivery,\n    getDeliverySummary,');
    rCode = rCode.replace('router.get(\'/\', getAllDeliveries);', 'router.get(\'/summary\', getDeliverySummary);\nrouter.get(\'/\', getAllDeliveries);');
    fs.writeFileSync(routesPath, rCode);
    console.log('Added /summary route.');
}
