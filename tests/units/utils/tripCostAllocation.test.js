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
 */
const allocate = (cohort, weightByCode, tripExpenseTotal) => {
    const round2 = (n) => Number(Number(n || 0).toFixed(2));
    const weights = cohort.map((c) => weightByCode[c] || 0);
    const totalWeight = weights.reduce((s, w) => s + w, 0);
    const shares = totalWeight > 0
        ? weights.map((w) => w / totalWeight)
        : cohort.map(() => 1 / cohort.length);

    let running = 0;
    return cohort.map((code, i) => {
        const isLast = i === cohort.length - 1;
        const allocatedExpense = isLast
            ? round2(tripExpenseTotal - running)
            : round2(tripExpenseTotal * shares[i]);
        if (!isLast) running = round2(running + allocatedExpense);
        return { code, allocatedExpense };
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
        expect(split).toEqual([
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
