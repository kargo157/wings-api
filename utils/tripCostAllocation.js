/**
 * Trip cost allocation across co-loaded poultry orders.
 *
 * A poultry order carries one hen type, so a truck delivering several hen types
 * is carrying several purchases on a single journey. The driver files one
 * expense bill for that journey, against one poultry order code. Read naively,
 * that purchase absorbs the entire cost of the trip and every purchase beside it
 * on the same truck looks free — the day's total stays right while both lines
 * lie, which is worse than being wrong in one place.
 *
 * So a trip's cost belongs to the trip, and is shared by what rode on it.
 *
 * Costs are divided by loaded weight — the freight convention (tonne-km),
 * because fuel burn and vehicle wear scale with the mass hauled. Loaded rather
 * than delivered weight: the truck hauled what was loaded, and sinkage is a loss
 * the purchase already carries through its own sinkage figures.
 *
 * Distance is NOT divided. Both purchases rode all 200km; halving it would
 * understate every trip and corrupt any ₹/km reading. Shared *attributes* show
 * whole on each member; shared *costs* are split.
 */

const { PoultryOrder, ShopOrder, ShopOrderPoultryOrder, DeliveryExpense } = require('../models');
const { Op } = require('sequelize');
const { deliveryDistanceKm } = require('./fuelEstimate');

const round2 = (n) => Number(Number(n || 0).toFixed(2));

/**
 * Groups codes that share at least one shop order into trip cohorts.
 * Union-find over (shop order -> codes) so a chain of shared orders resolves to
 * one cohort rather than several overlapping pairs.
 *
 * @param {Array<{shopOrderId: string, poultryOrderCode: string}>} pairs
 * @param {string[]} allCodes - every code in play, so solo orders get a cohort too
 * @returns {Map<string, string[]>} code -> sorted cohort codes
 */
const buildCohorts = (pairs, allCodes) => {
    const parent = new Map(allCodes.map((c) => [c, c]));

    const find = (c) => {
        if (!parent.has(c)) parent.set(c, c);
        while (parent.get(c) !== c) {
            parent.set(c, parent.get(parent.get(c)));
            c = parent.get(c);
        }
        return c;
    };
    const union = (a, b) => {
        const ra = find(a);
        const rb = find(b);
        if (ra !== rb) parent.set(ra, rb);
    };

    const codesByShopOrder = new Map();
    for (const { shopOrderId, poultryOrderCode } of pairs) {
        if (!shopOrderId || !poultryOrderCode) continue;
        if (!codesByShopOrder.has(shopOrderId)) codesByShopOrder.set(shopOrderId, []);
        codesByShopOrder.get(shopOrderId).push(poultryOrderCode);
    }
    for (const codes of codesByShopOrder.values()) {
        for (let i = 1; i < codes.length; i += 1) union(codes[0], codes[i]);
    }

    const membersByRoot = new Map();
    for (const code of parent.keys()) {
        const root = find(code);
        if (!membersByRoot.has(root)) membersByRoot.set(root, []);
        membersByRoot.get(root).push(code);
    }

    const cohortByCode = new Map();
    for (const members of membersByRoot.values()) {
        const sorted = [...members].sort();
        for (const code of members) cohortByCode.set(code, sorted);
    }
    return cohortByCode;
};

/**
 * Resolves every code that shares a trip with the given codes, including
 * co-loaded purchases outside the caller's current page or date filter.
 */
const expandToFullCohorts = async (codes) => {
    if (codes.length === 0) return { pairs: [], allCodes: [] };

    // codes -> shop orders (link table, plus the legacy scalar column)
    const seedLinks = await ShopOrderPoultryOrder.findAll({
        where: { poultryOrderCode: codes },
        attributes: ['shopOrderId', 'poultryOrderCode'],
    });
    const legacySeed = await ShopOrder.findAll({
        where: { poultryOrderCode: codes },
        attributes: ['orderId', 'poultryOrderCode'],
    });

    const shopOrderIds = [...new Set([
        ...seedLinks.map((l) => l.shopOrderId),
        ...legacySeed.map((o) => o.orderId),
    ])].filter(Boolean);

    if (shopOrderIds.length === 0) {
        return { pairs: [], allCodes: [...new Set(codes)] };
    }

    // shop orders -> every code they draw from
    const fullLinks = await ShopOrderPoultryOrder.findAll({
        where: { shopOrderId: shopOrderIds },
        attributes: ['shopOrderId', 'poultryOrderCode'],
    });
    const legacyFull = await ShopOrder.findAll({
        where: { orderId: shopOrderIds, poultryOrderCode: { [Op.not]: null } },
        attributes: ['orderId', 'poultryOrderCode'],
    });

    const pairs = [
        ...fullLinks.map((l) => ({ shopOrderId: l.shopOrderId, poultryOrderCode: l.poultryOrderCode })),
        ...legacyFull.map((o) => ({ shopOrderId: o.orderId, poultryOrderCode: o.poultryOrderCode })),
    ];

    const allCodes = [...new Set([...codes, ...pairs.map((p) => p.poultryOrderCode)])].filter(Boolean);
    return { pairs, allCodes };
};

/**
 * Builds per-code trip cost allocation for the given poultry order codes.
 *
 * @param {string[]} codes
 * @returns {Promise<Map<string, object>>} code -> allocation detail
 */
const buildTripCostContext = async (codes = []) => {
    const seed = [...new Set(codes.filter(Boolean))];
    const allocation = new Map();
    if (seed.length === 0) return allocation;

    const { pairs, allCodes } = await expandToFullCohorts(seed);
    const cohortByCode = buildCohorts(pairs, allCodes);

    // Loaded weight is the allocation basis; expenses are the pot to divide.
    const orders = await PoultryOrder.findAll({
        where: { poultryOrderCode: allCodes },
        attributes: ['poultryOrderCode', 'totalWeight', 'vehicleId'],
    });
    const weightByCode = new Map(orders.map((o) => [o.poultryOrderCode, parseFloat(o.totalWeight) || 0]));

    const expenses = await DeliveryExpense.findAll({ where: { poultryOrderCode: allCodes } });
    const expenseByCode = new Map(expenses.map((e) => [e.poultryOrderCode, e]));

    const done = new Set();
    for (const code of allCodes) {
        const cohort = cohortByCode.get(code) || [code];
        const key = cohort.join('|');
        if (done.has(key)) continue;
        done.add(key);

        // The whole pot: every bill filed against any member of this trip.
        const cohortExpenses = cohort.map((c) => expenseByCode.get(c)).filter(Boolean);
        const tripExpenseTotal = round2(
            cohortExpenses.reduce((sum, e) => sum + (parseFloat(e.totalExpense) || 0), 0),
        );

        // Trip distance spans the journey, so take the outer odometer bounds
        // rather than summing legs that may overlap.
        const starts = cohortExpenses.map((e) => Number(e.startKm)).filter(Number.isFinite);
        const ends = cohortExpenses.map((e) => Number(e.endKm)).filter(Number.isFinite);
        const tripDistanceKm = starts.length > 0 && ends.length > 0
            ? Math.max(0, Math.max(...ends) - Math.min(...starts))
            : cohortExpenses.reduce((max, e) => Math.max(max, deliveryDistanceKm(e)), 0);

        const weights = cohort.map((c) => weightByCode.get(c) || 0);
        const totalWeight = weights.reduce((s, w) => s + w, 0);
        // Equal split when weights are missing — never drop the cost.
        const shares = totalWeight > 0
            ? weights.map((w) => w / totalWeight)
            : cohort.map(() => 1 / cohort.length);

        // Allocate so the parts sum to the pot exactly: the last member absorbs
        // the rounding remainder. A split that doesn't reconcile is not a split.
        // Distance is allocated on the same basis as expense — every purchase
        // rode the same truck for the same journey, so the km driven "for" a
        // purchase is its proportional share of the whole trip, exactly like
        // the diesel burned getting it there. Works identically whether the
        // cohort has 2 members or 5, and however many shop orders drew from them.
        let runningExpense = 0;
        let runningDistance = 0;
        cohort.forEach((c, i) => {
            const isLast = i === cohort.length - 1;

            const allocatedExpense = isLast
                ? round2(tripExpenseTotal - runningExpense)
                : round2(tripExpenseTotal * shares[i]);
            if (!isLast) runningExpense = round2(runningExpense + allocatedExpense);

            const allocatedDistanceKm = isLast
                ? round2(tripDistanceKm - runningDistance)
                : round2(tripDistanceKm * shares[i]);
            if (!isLast) runningDistance = round2(runningDistance + allocatedDistanceKm);

            allocation.set(c, {
                tripPoultryOrderCodes: cohort,
                isSharedTrip: cohort.length > 1,
                tripExpenseTotal,
                allocatedExpense,
                expenseShareRatio: Number(shares[i].toFixed(4)),
                expenseShareBasis: totalWeight > 0 ? 'loadedWeight' : 'equalSplit',
                tripDistanceKm: round2(tripDistanceKm),
                allocatedDistanceKm,
                tripLoadedWeightKg: round2(totalWeight),
            });
        });
    }

    return allocation;
};

module.exports = {
    buildTripCostContext,
    buildCohorts,
};
