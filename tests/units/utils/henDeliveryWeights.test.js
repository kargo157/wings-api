const {
    parseHenDeliveries,
    totalDeliveredKg,
    entryMatchesHenType,
    deliveredKgForHenType,
    deliveredBirdsForHenType,
} = require('../../../utils/henDeliveryWeights');

const BROILER = { id: 1, code: 'BROILER', name: 'Broiler' };
const COUNTRY = { id: 4, code: 'COUNTRY', name: 'Country' };

const mixedDelivery = {
    henDeliveries: [
        { henType: 'Broiler', quantity: 100, totalWeightKg: 120 },
        { henType: 'Country', quantity: 40, totalWeightKg: 55 },
    ],
};

describe('henDeliveryWeights', () => {
    describe('parseHenDeliveries', () => {
        it('returns an empty array for a missing delivery', () => {
            expect(parseHenDeliveries(null)).toEqual([]);
            expect(parseHenDeliveries({})).toEqual([]);
        });

        it('parses a JSON string payload', () => {
            const parsed = parseHenDeliveries({
                henDeliveries: JSON.stringify([{ henType: 'Broiler', quantity: 10, totalWeightKg: 12 }]),
            });
            expect(parsed).toEqual([{ henTypeName: 'Broiler', quantity: 10, weightKg: 12 }]);
        });

        it('returns an empty array for malformed JSON rather than throwing', () => {
            expect(parseHenDeliveries({ henDeliveries: '{not json' })).toEqual([]);
        });

        it('tolerates a bare object instead of an array', () => {
            expect(parseHenDeliveries({ henDeliveries: { henType: 'Layer', totalWeightKg: 8 } }))
                .toEqual([{ henTypeName: 'Layer', quantity: 0, weightKg: 8 }]);
        });

        it('accepts the legacy weight and weightKg field names', () => {
            const parsed = parseHenDeliveries({
                henDeliveries: [
                    { henType: 'A', weight: 5 },
                    { henType: 'B', weightKg: 7 },
                ],
            });
            expect(parsed.map((e) => e.weightKg)).toEqual([5, 7]);
        });
    });

    describe('totalDeliveredKg', () => {
        it('sums every hen type', () => {
            expect(totalDeliveredKg(mixedDelivery)).toBe(175);
        });

        it('is zero when nothing was delivered', () => {
            expect(totalDeliveredKg(null)).toBe(0);
        });
    });

    describe('entryMatchesHenType', () => {
        it('matches on name and on code, case-insensitively', () => {
            expect(entryMatchesHenType({ henTypeName: 'broiler' }, BROILER)).toBe(true);
            expect(entryMatchesHenType({ henTypeName: 'BROILER' }, BROILER)).toBe(true);
        });

        it('does not match a different hen type', () => {
            expect(entryMatchesHenType({ henTypeName: 'Country' }, BROILER)).toBe(false);
        });

        it('does not match when either side is missing', () => {
            expect(entryMatchesHenType({ henTypeName: '' }, BROILER)).toBe(false);
            expect(entryMatchesHenType({ henTypeName: 'Broiler' }, null)).toBe(false);
        });
    });

    describe('deliveredKgForHenType', () => {
        // This is what stops a mixed shop order from dumping every hen type's
        // weight onto whichever poultry order happens to be linked.
        it('claims only its own hen type, not the whole delivery', () => {
            expect(deliveredKgForHenType(mixedDelivery, BROILER)).toBe(120);
            expect(deliveredKgForHenType(mixedDelivery, COUNTRY)).toBe(55);
        });

        it('splits the delivery exactly, with nothing lost or double counted', () => {
            const perType = deliveredKgForHenType(mixedDelivery, BROILER)
                + deliveredKgForHenType(mixedDelivery, COUNTRY);
            expect(perType).toBe(totalDeliveredKg(mixedDelivery));
        });

        it('is zero for a hen type that was not delivered', () => {
            expect(deliveredKgForHenType(mixedDelivery, { code: 'LAYER', name: 'Layer' })).toBe(0);
        });

        it('sums repeated entries of the same hen type', () => {
            const delivery = {
                henDeliveries: [
                    { henType: 'Broiler', totalWeightKg: 30 },
                    { henType: 'Broiler', totalWeightKg: 20 },
                ],
            };
            expect(deliveredKgForHenType(delivery, BROILER)).toBe(50);
        });
    });

    describe('deliveredBirdsForHenType', () => {
        it('counts birds for one hen type only', () => {
            expect(deliveredBirdsForHenType(mixedDelivery, BROILER)).toBe(100);
            expect(deliveredBirdsForHenType(mixedDelivery, COUNTRY)).toBe(40);
        });
    });
});
