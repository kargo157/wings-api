const { updatePoultryOrderDeliveredWeight, updatePoultryOrderStatus } = require('../../../utils/poultryCalculations');
const { ShopOrder, Delivery, PoultryOrder } = require('../../../models');

// Mock models
jest.mock('../../../models', () => ({
    ShopOrder: { findAll: jest.fn() },
    Delivery: {},
    PoultryOrder: { update: jest.fn() }
}));

describe('poultryCalculations utility', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('updatePoultryOrderDeliveredWeight', () => {
        it('should return if no poultryOrderCode is provided', async () => {
            const result = await updatePoultryOrderDeliveredWeight(null);
            expect(ShopOrder.findAll).not.toHaveBeenCalled();
            expect(result).toBeUndefined();
        });

        it('should correctly sum delivered weights for current poultryOrderCode', async () => {
            const poultryOrderCode = 'PO-1';
            const mockShopOrders = [
                { delivery: { henDeliveries: [{ weight: 100 }, { totalWeightKg: 50 }] } },
                { delivery: { henDeliveries: JSON.stringify([{ weightKg: 50.5 }]) } },
                { delivery: { henDeliveries: 'invalid-json' } }
            ];
            ShopOrder.findAll.mockResolvedValue(mockShopOrders);

            await updatePoultryOrderDeliveredWeight(poultryOrderCode);
            // Weight: 100 + 50 + 50.5 = 200.5
            expect(PoultryOrder.update).toHaveBeenCalledWith(
                { deliveredWeight: 200.5 },
                { where: { poultryOrderCode } }
            );
        });

        it('should handle single object henDeliveries', async () => {
            const poultryOrderCode = 'PO-1';
            const mockShopOrders = [
                { delivery: { henDeliveries: { weight: 100 } } }
            ];
            ShopOrder.findAll.mockResolvedValue(mockShopOrders);

            await updatePoultryOrderDeliveredWeight(poultryOrderCode);
            expect(PoultryOrder.update).toHaveBeenCalledWith(
                { deliveredWeight: 100 },
                { where: { poultryOrderCode } }
            );
        });

        it('should catch and log error during weight update from DB throwing', async () => {
            const poultryOrderCode = 'PO-1';
            ShopOrder.findAll.mockRejectedValue(new Error('DB Failed'));
            const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => { });

            await updatePoultryOrderDeliveredWeight(poultryOrderCode);
            expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('Error updating poultry delivered weight'), expect.any(Error));
            consoleSpy.mockRestore();
        });

        it('should catch and log error during weight update', async () => {
            const poultryOrderCode = 'PO-1';
            ShopOrder.findAll.mockRejectedValue(new Error('Fetch failed'));
            const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => { });

            await updatePoultryOrderDeliveredWeight(poultryOrderCode);
            expect(consoleSpy).toHaveBeenCalled();
            consoleSpy.mockRestore();
        });
    });

    describe('updatePoultryOrderStatus', () => {
        it('should return if no poultryOrderCode is provided', async () => {
            const result = await updatePoultryOrderStatus(null);
            expect(ShopOrder.findAll).not.toHaveBeenCalled();
            expect(result).toBeUndefined();
        });

        it('should return if no orders are found', async () => {
            ShopOrder.findAll.mockResolvedValue([]);
            await updatePoultryOrderStatus('PO-1');
            expect(PoultryOrder.update).not.toHaveBeenCalled();
        });

        it('should set status to Completed if all orders are Delivered', async () => {
            const poultryOrderCode = 'PO-1';
            ShopOrder.findAll.mockResolvedValue([
                { status: 'Delivered' },
                { status: 'Delivered' }
            ]);

            await updatePoultryOrderStatus(poultryOrderCode);
            expect(PoultryOrder.update).toHaveBeenCalledWith(
                { status: 'Completed' },
                { where: { poultryOrderCode } }
            );
        });

        it('should set status to Loaded if no orders are Delivered', async () => {
            const poultryOrderCode = 'PO-1';
            ShopOrder.findAll.mockResolvedValue([
                { status: 'Ordered' },
                { status: 'Loaded' }
            ]);

            await updatePoultryOrderStatus(poultryOrderCode);
            expect(PoultryOrder.update).toHaveBeenCalledWith(
                { status: 'Loaded' },
                { where: { poultryOrderCode } }
            );
        });

        it('should set status to In Transit if some orders are Delivered but not all', async () => {
            const poultryOrderCode = 'PO-1';
            ShopOrder.findAll.mockResolvedValue([
                { status: 'Delivered' },
                { status: 'Ordered' }
            ]);

            await updatePoultryOrderStatus(poultryOrderCode);
            expect(PoultryOrder.update).toHaveBeenCalledWith(
                { status: 'In Transit' },
                { where: { poultryOrderCode } }
            );
        });

        it('should catch and log error during status update', async () => {
            const poultryOrderCode = 'PO-1';
            ShopOrder.findAll.mockRejectedValue(new Error('Fetch failed'));
            const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => { });

            await updatePoultryOrderStatus(poultryOrderCode);
            expect(consoleSpy).toHaveBeenCalled();
            consoleSpy.mockRestore();
        });
    });
});
