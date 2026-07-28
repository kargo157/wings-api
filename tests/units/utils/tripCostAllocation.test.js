/**
 * Trip cost allocation across co-loaded poultry orders.
 *
 * One truck, one journey, one bill — but several purchases riding on it. If the
 * bill lands whole on the code it happens to be filed against, that purchase
 * looks unprofitable and its co-loaded sibling looks free. The day's total stays
 * right while both lines lie, which is the bug these guard.
 */

const { buildCohorts } = require('../../../utils/tripCostAllocation');

/**
 * Mirrors buildTripCostContext's allocation arithmetic without a database, so
 * the split rule and its reconciliation are pinned down independently.
 * Distance is allocated on the same shares as expense — every purchase rode
 * the same truck for the same journey, so this exercises both pots through
 * one shared-ratio computation, exactly as the real function does.
 */
const allocate = (cohort, weightByCode, tripExpenseTotal, tripDistanceKm = 0) => {
    const round2 = (n) => Number(Number(n || 0).toFixed(2));
    const weights = cohort.map((c) => weightByCode[c] || 0);
    const totalWeight = weights.reduce((s, w) => s + w, 0);
    const shares = totalWeight > 0
        ? weights.map((w) => w / totalWeight)
        : cohort.map(() => 1 / cohort.length);

    let runningExpense = 0;
    let runningDistance = 0;
    return cohort.map((code, i) => {
        const isLast = i === cohort.length - 1;
        const allocatedExpense = isLast
            ? round2(tripExpenseTotal - runningExpense)
            : round2(tripExpenseTotal * shares[i]);
        if (!isLast) runningExpense = round2(runningExpense + allocatedExpense);

        const allocatedDistanceKm = isLast
            ? round2(tripDistanceKm - runningDistance)
            : round2(tripDistanceKm * shares[i]);
        if (!isLast) runningDistance = round2(runningDistance + allocatedDistanceKm);

        return { code, allocatedExpense, allocatedDistanceKm };
    });
};

describe('trip cohorts', () => {
    it('groups purchases that share a shop order', () => {
        const pairs = [
            { shopOrderId: 'SO-1', poultryOrderCode: 'PF001-1' },
            { shopOrderId: 'SO-1', poultryOrderCode: 'PF001-2' },
        ];
        const cohorts = buildCohorts(pairs, ['PF001-1', 'PF001-2']);
        expect(cohorts.get('PF001-1')).toEqual(['PF001-1', 'PF001-2']);
        expect(cohorts.get('PF001-2')).toEqual(['PF001-1', 'PF001-2']);
    });

    it('keeps unrelated purchases in their own cohorts', () => {
        const pairs = [
            { shopOrderId: 'SO-1', poultryOrderCode: 'PF001-1' },
            { shopOrderId: 'SO-2', poultryOrderCode: 'PF002-1' },
        ];
        const cohorts = buildCohorts(pairs, ['PF001-1', 'PF002-1']);
        expect(cohorts.get('PF001-1')).toEqual(['PF001-1']);
        expect(cohorts.get('PF002-1')).toEqual(['PF002-1']);
    });

    it('merges a chain linked through different shop orders', () => {
        // A and B share one shop order; B and C share another — all one journey.
        const pairs = [
            { shopOrderId: 'SO-1', poultryOrderCode: 'A' },
            { shopOrderId: 'SO-1', poultryOrderCode: 'B' },
            { shopOrderId: 'SO-2', poultryOrderCode: 'B' },
            { shopOrderId: 'SO-2', poultryOrderCode: 'C' },
        ];
        const cohorts = buildCohorts(pairs, ['A', 'B', 'C']);
        expect(cohorts.get('A')).toEqual(['A', 'B', 'C']);
        expect(cohorts.get('C')).toEqual(['A', 'B', 'C']);
    });

    it('gives a solo purchase a cohort of itself', () => {
        const cohorts = buildCohorts([], ['PF001-1']);
        expect(cohorts.get('PF001-1')).toEqual(['PF001-1']);
    });
});

describe('trip cost allocation', () => {
    it('splits an equal-weight trip down the middle', () => {
        const split = allocate(['PF001-1', 'PF001-2'], { 'PF001-1': 100, 'PF001-2': 100 }, 300);
        expect(split.map((p) => ({ code: p.code, allocatedExpense: p.allocatedExpense }))).toEqual([
            { code: 'PF001-1', allocatedExpense: 150 },
            { code: 'PF001-2', allocatedExpense: 150 },
        ]);
    });

    it('charges the heavier load the larger share', () => {
        const split = allocate(['A', 'B'], { A: 300, B: 100 }, 400);
        expect(split[0].allocatedExpense).toBe(300);
        expect(split[1].allocatedExpense).toBe(100);
    });

    it('always reconciles to the trip total, even when the split does not divide evenly', () => {
        const split = allocate(['A', 'B', 'C'], { A: 100, B: 100, C: 100 }, 100);
        const sum = split.reduce((s, p) => s + p.allocatedExpense, 0);
        expect(Number(sum.toFixed(2))).toBe(100);
    });

    it('falls back to an equal split when no weights are recorded', () => {
        const split = allocate(['A', 'B'], { A: 0, B: 0 }, 250);
        expect(split[0].allocatedExpense).toBe(125);
        expect(split[1].allocatedExpense).toBe(125);
    });

    it('gives a solo purchase the whole bill', () => {
        const split = allocate(['A'], { A: 120 }, 300);
        expect(split[0].allocatedExpense).toBe(300);
    });

    it('never leaves a co-loaded purchase carrying zero of the trip', () => {
        const split = allocate(['A', 'B'], { A: 100, B: 100 }, 300);
        expect(split.every((p) => p.allocatedExpense > 0)).toBe(true);
    });
});

describe('distance allocation', () => {
    it('splits the journey the same way as expense, on the same shares', () => {
        const split = allocate(['A', 'B'], { A: 100, B: 100 }, 300, 200);
        expect(split[0].allocatedDistanceKm).toBe(100);
        expect(split[1].allocatedDistanceKm).toBe(100);
    });

    it('gives the heavier load the larger share of distance too', () => {
        const split = allocate(['A', 'B'], { A: 300, B: 100 }, 400, 200);
        expect(split[0].allocatedDistanceKm).toBe(150);
        expect(split[1].allocatedDistanceKm).toBe(50);
    });

    it('reconciles distance to the trip total exactly, not just approximately', () => {
        const split = allocate(['A', 'B', 'C'], { A: 100, B: 100, C: 100 }, 900, 100);
        const sum = split.reduce((s, p) => s + p.allocatedDistanceKm, 0);
        expect(Number(sum.toFixed(2))).toBe(100);
    });

    it('gives a solo purchase the entire journey', () => {
        const split = allocate(['A'], { A: 120 }, 300, 200);
        expect(split[0].allocatedDistanceKm).toBe(200);
    });
});

describe('generalizes beyond two purchases and one shop order', () => {
    it('splits a three-purchase trip proportionally by weight, reconciling both pots', () => {
        // Three hen types loaded on one truck, delivered across two different
        // shop orders — a chain, not a single pairwise link.
        const pairs = [
            { shopOrderId: 'SO-1', poultryOrderCode: 'PF-BROILER' },
            { shopOrderId: 'SO-1', poultryOrderCode: 'PF-SUSSEX' },
            { shopOrderId: 'SO-2', poultryOrderCode: 'PF-SUSSEX' },
            { shopOrderId: 'SO-2', poultryOrderCode: 'PF-COUNTRY' },
        ];
        const cohorts = buildCohorts(pairs, ['PF-BROILER', 'PF-SUSSEX', 'PF-COUNTRY']);
        const cohort = cohorts.get('PF-BROILER');
        expect(cohort).toEqual(['PF-BROILER', 'PF-COUNTRY', 'PF-SUSSEX']);

        const weights = { 'PF-BROILER': 100, 'PF-SUSSEX': 150, 'PF-COUNTRY': 50 };
        const split = allocate(cohort, weights, 600, 300);

        const byCode = Object.fromEntries(split.map((p) => [p.code, p]));
        expect(byCode['PF-BROILER'].allocatedExpense).toBe(200); // 100/300 of 600
        expect(byCode['PF-SUSSEX'].allocatedExpense).toBe(300); // 150/300 of 600
        expect(byCode['PF-COUNTRY'].allocatedExpense).toBe(100); // 50/300 of 600

        expect(byCode['PF-BROILER'].allocatedDistanceKm).toBe(100); // 100/300 of 300
        expect(byCode['PF-SUSSEX'].allocatedDistanceKm).toBe(150); // 150/300 of 300
        expect(byCode['PF-COUNTRY'].allocatedDistanceKm).toBe(50); // 50/300 of 300

        const totalExpense = split.reduce((s, p) => s + p.allocatedExpense, 0);
        const totalDistance = split.reduce((s, p) => s + p.allocatedDistanceKm, 0);
        expect(Number(totalExpense.toFixed(2))).toBe(600);
        expect(Number(totalDistance.toFixed(2))).toBe(300);
    });

    it('keeps a fourth shop order from fragmenting the cohort further', () => {
        // Four shop orders, three purchases, still one journey — the cohort
        // must not multiply just because more shop orders drew from it.
        const pairs = [
            { shopOrderId: 'SO-1', poultryOrderCode: 'A' },
            { shopOrderId: 'SO-2', poultryOrderCode: 'A' },
            { shopOrderId: 'SO-2', poultryOrderCode: 'B' },
            { shopOrderId: 'SO-3', poultryOrderCode: 'B' },
            { shopOrderId: 'SO-3', poultryOrderCode: 'C' },
            { shopOrderId: 'SO-4', poultryOrderCode: 'C' },
        ];
        const cohorts = buildCohorts(pairs, ['A', 'B', 'C']);
        expect(cohorts.get('A')).toEqual(['A', 'B', 'C']);
        expect(cohorts.get('B')).toEqual(['A', 'B', 'C']);
        expect(cohorts.get('C')).toEqual(['A', 'B', 'C']);
    });
});
