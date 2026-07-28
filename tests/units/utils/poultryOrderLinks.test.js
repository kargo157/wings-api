const { resolveRequestedCodes, codesForOrder } = require('../../../utils/poultryOrderLinks');

describe('poultryOrderLinks', () => {
    describe('resolveRequestedCodes', () => {
        it('returns null when the body mentions neither field (leave links alone)', () => {
            expect(resolveRequestedCodes({ status: 'Delivered' })).toBeNull();
            expect(resolveRequestedCodes({})).toBeNull();
        });

        it('accepts the legacy scalar poultryOrderCode', () => {
            expect(resolveRequestedCodes({ poultryOrderCode: 'PF001-1' })).toEqual(['PF001-1']);
        });

        it('accepts a poultryOrderCodes array', () => {
            expect(resolveRequestedCodes({ poultryOrderCodes: ['PF001-1', 'PF002-1'] }))
                .toEqual(['PF001-1', 'PF002-1']);
        });

        it('prefers the array when both are supplied', () => {
            const codes = resolveRequestedCodes({
                poultryOrderCode: 'LEGACY',
                poultryOrderCodes: ['PF001-1', 'PF002-1'],
            });
            expect(codes).toEqual(['PF001-1', 'PF002-1']);
        });

        it('treats null, undefined and empty string as an explicit clear', () => {
            expect(resolveRequestedCodes({ poultryOrderCode: null })).toEqual([]);
            expect(resolveRequestedCodes({ poultryOrderCode: '' })).toEqual([]);
            expect(resolveRequestedCodes({ poultryOrderCodes: null })).toEqual([]);
            expect(resolveRequestedCodes({ poultryOrderCodes: [] })).toEqual([]);
        });

        it('trims whitespace and drops blank entries', () => {
            expect(resolveRequestedCodes({ poultryOrderCodes: ['  PF001-1  ', '', '   '] }))
                .toEqual(['PF001-1']);
        });

        it('de-duplicates while preserving order, so the first stays primary', () => {
            expect(resolveRequestedCodes({ poultryOrderCodes: ['PF002-1', 'PF001-1', 'PF002-1'] }))
                .toEqual(['PF002-1', 'PF001-1']);
        });
    });

    describe('codesForOrder', () => {
        it('returns an empty array for a missing order', () => {
            expect(codesForOrder(null)).toEqual([]);
        });

        it('falls back to the legacy scalar column when no links exist', () => {
            expect(codesForOrder({ poultryOrderCode: 'PF001-1' })).toEqual(['PF001-1']);
            expect(codesForOrder({ poultryOrderCode: null })).toEqual([]);
        });

        it('returns every linked code with the primary first', () => {
            const order = {
                poultryOrderCode: 'PF001-1',
                poultryOrderLinks: [
                    { poultryOrderCode: 'PF002-1', isPrimary: false },
                    { poultryOrderCode: 'PF001-1', isPrimary: true },
                ],
            };
            expect(codesForOrder(order)).toEqual(['PF001-1', 'PF002-1']);
        });

        it('prefers link rows over the legacy column', () => {
            const order = {
                poultryOrderCode: 'STALE',
                poultryOrderLinks: [{ poultryOrderCode: 'PF001-1', isPrimary: true }],
            };
            expect(codesForOrder(order)).toEqual(['PF001-1']);
        });
    });
});
