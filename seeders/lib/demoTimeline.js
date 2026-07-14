'use strict';

/**
 * Coherent demo timeline generator — single source of truth for the
 * transactional seeders (006–012, 013).
 *
 * Generates the last 5 days (including today) so demo data is always
 * fresh, with the real business flow enforced end to end:
 *
 *   morning   → daily rates published; poultry order purchased (birds loaded)
 *   afternoon → shop orders delivered by the same vehicle/driver
 *   evening   → collections recorded (some via driver), expenses logged
 *
 * Invariants guaranteed by construction:
 *   - Every trading day has a published Rate (bills price from rates).
 *   - No delivery or collection exists on a day without a poultry purchase.
 *   - A collection never predates its order's delivery.
 *   - ShopOrder.amount = (day's CTBTA rate + shop.additionalPrice) × weightKg
 *     — every timeline shop prices by its chosen CTBTA rate, matching
 *     utils/priceCalculations.js; undelivered orders carry no amount (null).
 *   - Birds loaded = birds sold + small shrinkage (reconciliation shows
 *     a realistic unaccounted count, not garbage).
 *   - Vehicles, drivers and farms reference real seeded rows.
 *   - Today's second truck is still In Transit with one order not yet
 *     delivered (and therefore uncollected) to demo the live flow.
 */

const DAYS = 5; // today and the 4 days before it

// Reference rows from earlier seeders
const FARMS = {
    1: 'Green Valley Poultry Farm',
    2: 'Sunrise Hen Farm',
};
const VEHICLES = {
    1: 'TN-20-TY-5171',
    2: 'TN-22-TY-5172',
    3: 'TN-24-TY-5173',
    4: 'TN-26-TY-5174',
};
const DRIVERS = {
    5: 'Ravi Kumar',
    6: 'Suresh Patel',
    7: 'Dinesh Verma',
};
const OFFICE_STAFF = [3, 4]; // Kiran Rao (owner), Meena Iyer (manager)

// Active shops on the delivery routes (id/pricing from 005-seed-shops).
// All five price by their chosen CTBTA rate with an additional charge,
// so effective ₹/kg = day's CTBTA + additional (additional takes the
// slot over discount, same as utils/priceCalculations.js).
const SHOPS = {
    APV001: { id: 1, name: 'Vizag Chicken House', discount: 5.0, additional: 2.0 },
    APJ001: { id: 5, name: 'Krishna Chicken Center', discount: 6.0, additional: 2.5 },
    APT001: { id: 8, name: 'Tirupati Chicken Store', discount: 5.5, additional: 2.5 },
    TNC001: { id: 10, name: 'Chennai Chicken Mart', discount: 6.0, additional: 3.0 },
    TNM001: { id: 17, name: 'Madurai Chicken Shop', discount: 5.0, additional: 2.0 },
};

// Daily published rates per hen type (henTypeId → values). Broiler carries
// the CTBTA/CPWA/vencob trade rates; the others just tentative/billing.
// Broiler CTBTA is the price every timeline shop bills at.
const RATE_PLAN = [
    {
        1: { 'vencob': 120.50, 'CTBTA': 95.25, 'CPWA': 110.75, 'Tentative Price': 120.50, 'Billing Price': 118.00 },
        2: { 'Tentative Price': 105.00, 'Billing Price': 103.50 },
        3: { 'Tentative Price': 95.25, 'Billing Price': 94.00 },
        4: { 'Tentative Price': 110.75, 'Billing Price': 109.25 },
    },
    {
        1: { 'vencob': 125.00, 'CTBTA': 98.50, 'CPWA': 115.00, 'Tentative Price': 125.00, 'Billing Price': 122.50 },
        2: { 'Tentative Price': 107.25, 'Billing Price': 105.75 },
        3: { 'Tentative Price': 98.50, 'Billing Price': 97.00 },
        4: { 'Tentative Price': 115.00, 'Billing Price': 113.50 },
    },
    {
        1: { 'vencob': 118.75, 'CTBTA': 93.00, 'CPWA': 108.50, 'Tentative Price': 118.75, 'Billing Price': 116.25 },
        2: { 'Tentative Price': 103.50, 'Billing Price': 102.00 },
        3: { 'Tentative Price': 93.00, 'Billing Price': 91.75 },
        4: { 'Tentative Price': 108.50, 'Billing Price': 107.00 },
    },
    {
        1: { 'vencob': 130.00, 'CTBTA': 102.00, 'CPWA': 120.00, 'Tentative Price': 130.00, 'Billing Price': 127.50 },
        2: { 'Tentative Price': 111.00, 'Billing Price': 109.50 },
        3: { 'Tentative Price': 102.00, 'Billing Price': 100.50 },
        4: { 'Tentative Price': 120.00, 'Billing Price': 118.50 },
    },
    {
        1: { 'vencob': 128.50, 'CTBTA': 100.75, 'CPWA': 118.25, 'Tentative Price': 128.50, 'Billing Price': 126.00 },
        2: { 'Tentative Price': 109.75, 'Billing Price': 108.25 },
        3: { 'Tentative Price': 100.75, 'Billing Price': 99.25 },
        4: { 'Tentative Price': 118.25, 'Billing Price': 116.75 },
    },
];

// Per-day plan. billing = farm billing price ₹/kg; birds sold per shop.
const DAY_PLAN = [
    { po1: { billing: 102, shrink: 5 }, po2: { billing: 98, shrink: 4 }, birds: { APV001: 60, APJ001: 55, APT001: 50, TNC001: 70, TNM001: 55 } },
    { po1: { billing: 104, shrink: 6 }, po2: { billing: 99, shrink: 4 }, birds: { APV001: 65, APJ001: 50, APT001: 55, TNC001: 75, TNM001: 60 } },
    { po1: { billing: 105, shrink: 4 }, po2: { billing: 97, shrink: 5 }, birds: { APV001: 55, APJ001: 60, APT001: 45, TNC001: 65, TNM001: 50 } },
    { po1: { billing: 103, shrink: 5 }, po2: { billing: 100, shrink: 3 }, birds: { APV001: 70, APJ001: 55, APT001: 60, TNC001: 80, TNM001: 65 } },
    { po1: { billing: 106, shrink: 5 }, po2: { billing: 101, shrink: 4 }, birds: { APV001: 60, APJ001: 65, APT001: 50, TNC001: 70, TNM001: 55 } },
];

// Truck 1 (farm 1) rotates vehicle/driver; truck 2 (farm 2) is Suresh's fixed route
const PO1_VEHICLE = [1, 3, 1, 3, 1];
const PO1_DRIVER = [5, 7, 5, 7, 5];
const PO2_VEHICLE = [2, 4, 2, 4, 2];
const PO2_DRIVER = [6, 6, 6, 6, 6];

// PO1 route serves AP shops, PO2 route serves TN shops
const PO1_SHOPS = ['APV001', 'APJ001', 'APT001'];
const PO2_SHOPS = ['TNC001', 'TNM001'];

// Collection behaviour per shop: what fraction is paid, when and by whom.
//   ratio 1 + nextDay → pays in full the following morning (dues until then)
//   viaDriver        → driver collects on the route (source Vehicle)
const PAY_RULES = {
    APV001: { ratio: 1.0, mode: 'Cash', nextDay: false, viaDriver: false },
    APJ001: { ratio: 1.0, mode: 'UPI', nextDay: true, viaDriver: false },
    APT001: { ratio: 0.8, mode: 'Cash', nextDay: false, viaDriver: true },
    TNC001: { ratio: 0.5, mode: 'UPI', nextDay: false, viaDriver: false },
    TNM001: { ratio: 0.7, mode: 'Cash', nextDay: false, viaDriver: true },
};

const KM_BASE = { 1: 12400, 2: 26150, 3: 18900, 4: 31500 };

// Valid v4 UUIDs (version nibble 4, variant 8) — API validation enforces
// uuidv4, so seeded ids must pass the same check the UI's ids do.
const uuid = (prefix, seq) => `${prefix}0000000-0000-4000-8000-${String(seq).padStart(12, '0')}`;

const pad2 = (n) => String(n).padStart(2, '0');

/** Local calendar date (server runs in IST alongside the user). */
const dayStr = (offsetFromToday) => {
    const d = new Date();
    d.setDate(d.getDate() - offsetFromToday);
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
};

/** DDMMYY token for poultry order codes, e.g. 040726. */
const codeToken = (isoDay) => {
    const [y, m, d] = isoDay.split('-');
    return `${d}${m}${y.slice(2)}`;
};

/**
 * All intra-day times use morning/midday UTC so the calendar date is the
 * same in UTC and IST — date-bucketing can never drift a day.
 */
const at = (isoDay, hhmm) => `${isoDay}T${hhmm}:00.000Z`;

function buildTimeline() {
    const poultryOrders = [];
    const shopOrders = [];
    const deliveries = [];
    const collections = [];
    const expenses = [];
    const rates = [];
    const rateDetails = [];

    // driverId → [{ day, amount }] for settlement generation
    const driverCash = {};

    let orderSeq = 0;
    let collectionSeq = 0;
    let expenseSeq = 0;
    let upiSeq = 0;
    let rateDetailSeq = 0;
    const kmSoFar = { ...KM_BASE };

    const days = [];
    for (let i = DAYS - 1; i >= 0; i--) days.push(dayStr(i)); // oldest → today
    const today = days[DAYS - 1];

    days.forEach((day, dayIdx) => {
        const plan = DAY_PLAN[dayIdx];
        const token = codeToken(day);

        // ── Daily rates published in the morning ────────────────────────
        const rateId = dayIdx + 1;
        const ratePublishedAt = at(day, '02:30'); // ~08:00 IST
        rates.push({
            id: rateId,
            date: day,
            createdAt: ratePublishedAt,
            updatedAt: ratePublishedAt,
            deletedAt: null,
        });
        Object.entries(RATE_PLAN[dayIdx]).forEach(([henTypeId, values]) => {
            rateDetailSeq += 1;
            rateDetails.push({
                id: rateDetailSeq,
                rateId,
                henTypeId: Number(henTypeId),
                values: JSON.stringify(values),
                createdAt: ratePublishedAt,
                updatedAt: ratePublishedAt,
            });
        });

        const trucks = [
            {
                idx: 1, farmId: 1, plan: plan.po1, shops: PO1_SHOPS,
                vehicleId: PO1_VEHICLE[dayIdx], driverId: PO1_DRIVER[dayIdx],
                code: `PF001-${token}-1`, createdAtTime: '03:00',
            },
            {
                idx: 2, farmId: 2, plan: plan.po2, shops: PO2_SHOPS,
                vehicleId: PO2_VEHICLE[dayIdx], driverId: PO2_DRIVER[dayIdx],
                code: `PF002-${token}-1`, createdAtTime: '03:30',
            },
        ];

        trucks.forEach((truck) => {
            const poId = dayIdx * 2 + truck.idx;
            const soldBirds = truck.shops.reduce((s, code) => s + plan.birds[code], 0);
            const loadedBirds = soldBirds + truck.plan.shrink;

            let deliveredWeight = 0;

            truck.shops.forEach((shopCode, stopIdx) => {
                orderSeq += 1;
                const shop = SHOPS[shopCode];
                const birds = plan.birds[shopCode];
                const weight = birds; // ~1 kg/bird, matching farm weights
                // Bill from the day's published rates: the shop's chosen
                // CTBTA rate plus its additional charge (never the poultry
                // order's purchase price) — mirrors utils/priceCalculations.js
                const ctbta = RATE_PLAN[dayIdx][1]['CTBTA'];
                const unitPrice = ctbta + shop.additional;
                const amount = unitPrice * weight;

                // Today's last stop on truck 2 is still on the road
                const stillOnRoad = day === today && truck.idx === 2 && stopIdx === truck.shops.length - 1;

                const orderId = uuid('a', orderSeq);
                const orderTime = at(day, `04:${pad2(stopIdx * 10)}`);       // ~09:30 IST
                const deliveryTime = at(day, `09:${pad2(30 + stopIdx * 10)}`); // ~15:00 IST

                shopOrders.push({
                    orderId,
                    orderCode: `${shopCode}-${dayIdx + 1}`,
                    poultryOrderCode: truck.code,
                    shopName: shop.name,
                    shopCode,
                    status: stillOnRoad ? 'Out For Delivery' : 'Delivered',
                    orderDate: orderTime,
                    assignedVehicleId: truck.vehicleId,
                    driverId: truck.driverId,
                    deliveredAt: stillOnRoad ? null : deliveryTime,
                    shopId: shop.id,
                    // Not yet delivered → nothing billed yet (the app
                    // computes the amount from delivered weight)
                    amount: stillOnRoad ? null : amount.toFixed(2),
                    orderDetails: JSON.stringify([{ henType: 'Broiler', birdCount: birds, weightKg: weight }]),
                    createdAt: orderTime,
                    updatedAt: stillOnRoad ? orderTime : deliveryTime,
                    deletedAt: null,
                });

                if (stillOnRoad) return;

                deliveredWeight += weight;

                deliveries.push({
                    id: uuid('b', orderSeq),
                    orderId,
                    henDeliveries: JSON.stringify([{ henType: 'Broiler', quantity: birds, totalWeightKg: weight }]),
                    deliveryDate: deliveryTime,
                    status: 'Delivered',
                    createdAt: deliveryTime,
                    updatedAt: deliveryTime,
                });

                // ── Collection for this delivery ────────────────────────
                const rule = PAY_RULES[shopCode];
                if (rule.nextDay && day === today) return; // pays tomorrow — still due

                collectionSeq += 1;
                const paid = Math.round(amount * rule.ratio);
                const collectDay = rule.nextDay ? dayStr(DAYS - 2 - dayIdx) : day;
                const collectTime = rule.nextDay
                    ? at(collectDay, '05:00')                       // next morning ~10:30 IST
                    : at(day, `11:${pad2(30 + stopIdx * 10)}`);     // same evening ~17:00 IST

                const viaDriver = rule.viaDriver;
                if (viaDriver) {
                    (driverCash[truck.driverId] ||= []).push({ dayIdx, amount: paid });
                }

                collections.push({
                    id: uuid('c', collectionSeq),
                    shopId: shop.id,
                    orderId,
                    collectedById: viaDriver ? truck.driverId : OFFICE_STAFF[collectionSeq % 2],
                    vehicleId: viaDriver ? truck.vehicleId : null,
                    driverId: viaDriver ? truck.driverId : null,
                    amountCollected: paid.toFixed(2),
                    paymentMode: rule.mode,
                    source: viaDriver ? 'Vehicle' : 'Shop',
                    // recent driver cash is still awaiting office verification
                    status: viaDriver && dayIdx >= DAYS - 2 ? 'Collected' : 'Verified',
                    collectedAt: collectTime,
                    notes: rule.ratio < 1 ? 'Partial payment' : null,
                    billNumber: rule.mode === 'UPI' ? `UPI-${token}-${String(++upiSeq).padStart(3, '0')}` : null,
                    createdAt: collectTime,
                    updatedAt: collectTime,
                });
            });

            poultryOrders.push({
                id: poId,
                poultryOrderCode: truck.code,
                date: `${day}T00:00:00.000Z`,
                poultryFarmId: truck.farmId,
                poultryFarmName: FARMS[truck.farmId],
                vehicleId: truck.vehicleId,
                registrationNumber: VEHICLES[truck.vehicleId],
                driverId: truck.driverId,
                driverName: DRIVERS[truck.driverId],
                henTypeId: 1, // Broiler
                henTypeName: 'Broiler',
                birds: loadedBirds,
                totalWeight: loadedBirds.toFixed(2),
                deliveredWeight: deliveredWeight.toFixed(2),
                tentativePrice: (truck.plan.billing - 2).toFixed(2),
                billingPrice: truck.plan.billing.toFixed(2),
                status: deliveredWeight < soldBirds ? 'In Transit' : 'Completed',
                createdAt: at(day, truck.createdAtTime),
                updatedAt: at(day, '10:00'),
            });

            // ── Day-end trip expense for this truck ─────────────────────
            expenseSeq += 1;
            const tripKm = (truck.idx === 1 ? 160 : 150) + dayIdx * 5;
            const startKm = kmSoFar[truck.vehicleId];
            kmSoFar[truck.vehicleId] += tripKm;

            expenses.push({
                id: uuid('e', expenseSeq),
                poultryOrderId: poId,
                poultryOrderCode: truck.code,
                driverName: DRIVERS[truck.driverId],
                driverId: truck.driverId,
                vehicleId: truck.vehicleId,
                registrationNumber: VEHICLES[truck.vehicleId],
                expenseDate: at(day, '13:00'), // ~18:30 IST
                tiffin: '50.00',
                lunch: (120 + truck.idx * 10).toFixed(2),
                dinner: '140.00',
                tea: '30.00',
                fine: dayIdx === 2 && truck.idx === 2 ? '500.00' : '0.00',
                extraCharges: '20.00',
                startKm: startKm.toFixed(2),
                endKm: (startKm + tripKm).toFixed(2),
                notes: dayIdx === 2 && truck.idx === 2 ? 'Overloading fine at checkpost' : 'Normal trip',
                createdAt: at(day, '13:00'),
                updatedAt: at(day, '13:00'),
            });
        });
    });

    // ── Driver settlements: partial handovers so "cash in hand" is real ──
    const settlements = [];
    const sumDays = (driverId, fromIdx, toIdx) =>
        (driverCash[driverId] || [])
            .filter((c) => c.dayIdx >= fromIdx && c.dayIdx <= toIdx)
            .reduce((s, c) => s + c.amount, 0);

    // Suresh (6) handed over his first two days' cash on day 3,
    // and day 3's cash this morning — keeps day 4 (today) in hand.
    const suresh01 = sumDays(6, 0, 1);
    if (suresh01 > 0) {
        settlements.push({
            driverId: 6, settlementDate: days[2], amountSettled: suresh01.toFixed(2),
            notes: 'Day-end handover at office', createdAt: at(days[2], '13:30'), updatedAt: at(days[2], '13:30'),
        });
    }
    const suresh2 = sumDays(6, 2, 2);
    if (suresh2 > 0) {
        settlements.push({
            driverId: 6, settlementDate: days[4], amountSettled: suresh2.toFixed(2),
            notes: 'Morning handover', createdAt: at(days[4], '03:30'), updatedAt: at(days[4], '03:30'),
        });
    }
    // Ravi (5) settled his day 0 + day 2 route cash on day 3.
    const ravi = sumDays(5, 0, 2);
    if (ravi > 0) {
        settlements.push({
            driverId: 5, settlementDate: days[3], amountSettled: ravi.toFixed(2),
            notes: 'Handover at office', createdAt: at(days[3], '13:30'), updatedAt: at(days[3], '13:30'),
        });
    }
    // Dinesh (7) has not settled yet — full route cash still in hand.

    return { poultryOrders, shopOrders, deliveries, collections, expenses, settlements, rates, rateDetails };
}

module.exports = { buildTimeline };
