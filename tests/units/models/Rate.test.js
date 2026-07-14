const { sequelize, Rate, RateDetail, HenType } = require('../../../models');

jest.setTimeout(10000);

describe('Rate Model', () => {
    beforeAll(async () => {
        await sequelize.sync({ alter: true });
    });

    beforeEach(async () => {
        // Clear all tables before each test
        await sequelize.truncate({ cascade: true });
    });

    afterAll(async () => {
        await sequelize.close();
    });

    describe('Rate Creation', () => {
        it('should create a rate with valid data', async () => {
            const rate = await Rate.create({ date: new Date('2026-03-14') });

            expect(rate).toBeDefined();
            expect(rate.id).toBeDefined();
            expect(rate.date).toBeDefined();
            expect(rate.deletedAt).toBeNull();
        });

        it('should fail to create rate without date', async () => {
            try {
                await Rate.create({});
                throw new Error('Should have thrown validation error');
            } catch (error) {
                expect(error.name).toBe('SequelizeValidationError');
            }
        });
    });

    describe('Rate Associations', () => {
        it('should have many RateDetails with values keyed by rate names', async () => {
            const henType = await HenType.create({
                code: 'broiler',
                name: 'Broiler',
                rates: ['vencob', 'CTBTA', 'CPWA', 'Tentative Price', 'Billing Price'],
            });

            const rate = await Rate.create({ date: new Date('2026-03-14') });

            const rateDetail = await RateDetail.create({
                rateId: rate.id,
                henTypeId: henType.id,
                values: { 'CTBTA': 95.25, 'CPWA': 110.75, 'Tentative Price': 120.0 },
            });

            const rateWithDetails = await Rate.findByPk(rate.id, {
                include: {
                    model: RateDetail,
                    as: 'rateDetails',
                },
            });

            expect(rateWithDetails.rateDetails).toBeDefined();
            expect(rateWithDetails.rateDetails.length).toBe(1);
            expect(rateWithDetails.rateDetails[0].id).toBe(rateDetail.id);
            expect(rateWithDetails.rateDetails[0].values['CTBTA']).toBe(95.25);
            expect(rateWithDetails.rateDetails[0].values['Tentative Price']).toBe(120.0);
        });

        it('should default values to an empty object', async () => {
            const henType = await HenType.create({ code: 'layer', name: 'Layer' });
            const rate = await Rate.create({ date: new Date('2026-03-14') });

            const rateDetail = await RateDetail.create({
                rateId: rate.id,
                henTypeId: henType.id,
            });

            expect(rateDetail.values).toEqual({});
        });
    });

    describe('Soft Deletes', () => {
        it('should soft delete a rate', async () => {
            const rate = await Rate.create({ date: new Date('2026-03-14') });

            await rate.destroy();

            const deletedRate = await Rate.findByPk(rate.id, {
                paranoid: false, // Include soft-deleted records
            });

            expect(deletedRate).toBeDefined();
            expect(deletedRate.deletedAt).not.toBeNull();
        });

        it('should exclude soft deleted rates from normal queries', async () => {
            await Rate.create({ date: new Date('2026-03-14') });

            const rate2 = await Rate.create({ date: new Date('2026-03-15') });
            await rate2.destroy();

            const activeRates = await Rate.findAll();

            expect(activeRates.length).toBe(1);
            expect(activeRates[0].date).toEqual(new Date('2026-03-14'));
        });
    });

    describe('Rate Updates', () => {
        it('should update the rate date', async () => {
            const rate = await Rate.create({ date: new Date('2026-03-14') });

            await rate.update({ date: new Date('2026-03-20') });

            expect(rate.date).toEqual(new Date('2026-03-20'));
        });
    });
});
