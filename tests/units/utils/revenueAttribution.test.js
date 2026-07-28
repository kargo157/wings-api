/**
 * Revenue attribution across poultry orders.
 *
 * A shop order drawing from several purchases splits its bill across them. The
 * links must sum to exactly the order's amount — if any purchase claimed the
 * whole thing, system-wide revenue would multiply; if the split missed a
 * purchase, that purchase reports zero revenue and its margin collapses to
 * minus its expenses, which is the bug this guards.
 */

const { entryMatchesHenType } = require('../../../utils/henDeliveryWeights');

/**
 * Mirrors attributeLinesToPoultryOrders' arithmetic without a database, so the
 * split rule itself is pinned down.
 */
const splitLines = (lines, links) => links.map((link) => {
    const matching = link.henType ? lines.filter((l) => entryMatchesHenType(l, link.henType)) : [];
    const claimants = link.henType
        ? links.filter((other) => other.henTypeId === link.henTypeId).length
        : 1;
    const share = (v) => (claimants > 1 ? v / claimants : v);
    return {
        poultryOrderCode: link.poultryOrderCode,
        amount: Number(matching.reduce((s, l) => s + share(l.amount), 0).toFixed(2)),
        weightKg: Number(matching.reduce((s, l) => s + share(l.weightKg), 0).toFixed(2)),
    };
});

const SUSSEX = { id: 2, code: 'SUSSEX', name: 'Sussex Chicken' };
const BROILER = { id: 1, code: 'BROILER', name: 'Broiler' };

describe('revenue attribution across poultry orders', () => {
    it('splits a mixed order so the parts sum to the whole bill', () => {
        const lines = [
            { henTypeName: 'SUSSEX', weightKg: 90, quantity: 100, amount: 8550 },
            { henTypeName: 'BROILER', weightKg: 90, quantity: 100, amount: 8550 },
        ];
        const links = [
            { poultryOrderCode: 'PF001-1', henTypeId: 2, henType: SUSSEX },
            { poultryOrderCode: 'PF001-2', henTypeId: 1, henType: BROILER },
        ];

        const split = splitLines(lines, links);
        expect(split).toEqual([
            { poultryOrderCode: 'PF001-1', amount: 8550, weightKg: 90 },
            { poultryOrderCode: 'PF001-2', amount: 8550, weightKg: 90 },
        ]);

        const orderTotal = lines.reduce((s, l) => s + l.amount, 0);
        expect(split.reduce((s, p) => s + p.amount, 0)).toBe(orderTotal);
    });

    it('never lets a purchase claim another hen type’s revenue', () => {
        const lines = [
            { henTypeName: 'SUSSEX', weightKg: 90, quantity: 100, amount: 8550 },
            { henTypeName: 'BROILER', weightKg: 90, quantity: 100, amount: 8550 },
        ];
        const [sussex] = splitLines(lines, [{ poultryOrderCode: 'PF001-1', henTypeId: 2, henType: SUSSEX }]);
        expect(sussex.amount).toBe(8550);
        expect(sussex.amount).not.toBe(17100);
    });

    it('gives a single-purchase order the entire amount', () => {
        const lines = [{ henTypeName: 'BROILER', weightKg: 120, quantity: 100, amount: 11490 }];
        const split = splitLines(lines, [{ poultryOrderCode: 'PF001-1', henTypeId: 1, henType: BROILER }]);
        expect(split[0].amount).toBe(11490);
    });

    it('shares evenly when one hen type is drawn from two trucks', () => {
        const lines = [{ henTypeName: 'BROILER', weightKg: 120, quantity: 100, amount: 11490 }];
        const links = [
            { poultryOrderCode: 'PF001-1', henTypeId: 1, henType: BROILER },
            { poultryOrderCode: 'PF002-1', henTypeId: 1, henType: BROILER },
        ];

        const split = splitLines(lines, links);
        expect(split[0].amount).toBe(5745);
        expect(split[1].amount).toBe(5745);
        expect(split[0].amount + split[1].amount).toBe(11490);
    });

    it('attributes nothing to a purchase whose hen type was not delivered', () => {
        const lines = [{ henTypeName: 'BROILER', weightKg: 120, quantity: 100, amount: 11490 }];
        const split = splitLines(lines, [{ poultryOrderCode: 'PF001-1', henTypeId: 4, henType: { code: 'COUNTRY', name: 'Country' } }]);
        expect(split[0].amount).toBe(0);
    });
});
