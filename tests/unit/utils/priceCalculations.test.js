const { updateOrderAmount } = require('../../../utils/priceCalculations');
const { ShopOrder, Shop, PoultryOrder, Delivery } = require('../../../models');

// Mock models
jest.mock('../../../models', () => ({
    ShopOrder: { findByPk: jest.fn() },
    Shop: { findByPk: jest.fn() },
    PoultryOrder: { findOne: jest.fn() },
    Delivery: { findByPk: jest.fn() },
    sequelize: { transaction: jest.fn() }
}));

describe('priceCalculations utility', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('updateOrderAmount', () => {
        it('should return undefined if no orderId is provided', async () => {
            const result = await updateOrderAmount(null);
            expect(result).toBeUndefined();
        });

        it('should return undefined if the order is not found', async () => {
            ShopOrder.findByPk.mockResolvedValue(null);
            const result = await updateOrderAmount('any-id');
            expect(result).toBeUndefined();
        });

        it('should return undefined if any key component (delivery or poultryOrderCode) is missing', async () => {
            // Missing delivery
            ShopOrder.findByPk.mockResolvedValue({ id: '1', poultryOrderCode: 'PO-1', delivery: null });
            expect(await updateOrderAmount('1')).toBeUndefined();

            // Missing poultryOrderCode
            ShopOrder.findByPk.mockResolvedValue({ id: '2', poultryOrderCode: null, delivery: {} });
            expect(await updateOrderAmount('2')).toBeUndefined();
        });

        it('should return undefined if the poultryOrder is not found', async () => {
            ShopOrder.findByPk.mockResolvedValue({ id: '1', poultryOrderCode: 'PO-1', delivery: {} });
            PoultryOrder.findOne.mockResolvedValue(null);

            const result = await updateOrderAmount('1');
            expect(result).toBeUndefined();
        });

        it('should correctly calculate amount with array henDeliveries', async () => {
            const orderMock = {
                id: '1',
                poultryOrderCode: 'PO-1',
                delivery: {
                    henDeliveries: [
                        { weight: 10 },
                        { totalWeightKg: 20 },
                        { weightKg: 30 }
                    ]
                },
                shop: { discountPrice: 5 },
                update: jest.fn()
            };
            ShopOrder.findByPk.mockResolvedValue(orderMock);
            PoultryOrder.findOne.mockResolvedValue({ billingPrice: 100 });

            const amount = await updateOrderAmount('1');
            // Weight: 10 + 20 + 30 = 60
            // Price: 100 - 5 = 95
            // Total: 95 * 60 = 5700.00
            expect(amount).toBe('5700.00');
            expect(orderMock.update).toHaveBeenCalledWith({ amount: '5700.00' });
        });

        it('should handle stringified JSON in henDeliveries', async () => {
            const orderMock = {
                id: '1',
                poultryOrderCode: 'PO-1',
                delivery: {
                    henDeliveries: JSON.stringify([{ weight: 10 }])
                },
                shop: null,
                update: jest.fn()
            };
            ShopOrder.findByPk.mockResolvedValue(orderMock);
            PoultryOrder.findOne.mockResolvedValue({ billingPrice: 100 });

            const amount = await updateOrderAmount('1');
            // Weight: 10, Price: 100, Total: 1000.00
            expect(amount).toBe('1000.00');
        });

        it('should handle invalid JSON in henDeliveries', async () => {
            const orderMock = {
                id: '1',
                poultryOrderCode: 'PO-1',
                delivery: {
                    henDeliveries: 'invalid-json'
                },
                shop: null,
                update: jest.fn()
            };
            ShopOrder.findByPk.mockResolvedValue(orderMock);
            PoultryOrder.findOne.mockResolvedValue({ billingPrice: 100 });

            const amount = await updateOrderAmount('1');
            expect(amount).toBe('0.00');
        });

        it('should handle object (non-array) henDeliveries', async () => {
            const orderMock = {
                id: '1',
                poultryOrderCode: 'PO-1',
                delivery: {
                    henDeliveries: { weight: 15 }
                },
                shop: null,
                update: jest.fn()
            };
            ShopOrder.findByPk.mockResolvedValue(orderMock);
            PoultryOrder.findOne.mockResolvedValue({ billingPrice: 100 });

            const amount = await updateOrderAmount('1');
            expect(amount).toBe('1500.00');
        });

        it('should throw error if update failed', async () => {
            const orderMock = {
                id: '1',
                poultryOrderCode: 'PO-1',
                delivery: { henDeliveries: [] },
                shop: null,
                update: jest.fn().mockRejectedValue(new Error('Update failed'))
            };
            ShopOrder.findByPk.mockResolvedValue(orderMock);
            PoultryOrder.findOne.mockResolvedValue({ billingPrice: 100 });

            await expect(updateOrderAmount('1')).rejects.toThrow('Update failed');
        });
    });
});
