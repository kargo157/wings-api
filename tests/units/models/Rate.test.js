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
            const rate = await Rate.create({
                date: new Date('2026-03-14'),
                vencob: 45.50,
                ctbta: 12.75,
                cpwa: 8.25,
            });

            expect(rate).toBeDefined();
            expect(rate.id).toBeDefined();
            expect(rate.date).toBeDefined();
            expect(Number(rate.vencob)).toBe(45.50);
            expect(Number(rate.ctbta)).toBe(12.75);
            expect(Number(rate.cpwa)).toBe(8.25);
            expect(rate.deletedAt).toBeNull();
        });

        it('should fail to create rate without date', async () => {
            try {
                await Rate.create({
                    vencob: 45.50,
                    ctbta: 12.75,
                    cpwa: 8.25,
                });
                throw new Error('Should have thrown validation error');
            } catch (error) {
                expect(error.name).toBe('SequelizeValidationError');
            }
        });

        it('should fail to create rate without vencob', async () => {
            try {
                await Rate.create({
                    date: new Date('2026-03-14'),
                    ctbta: 12.75,
                    cpwa: 8.25,
                });
                throw new Error('Should have thrown validation error');
            } catch (error) {
                expect(error.name).toBe('SequelizeValidationError');
            }
        });

        it('should allow multiple rates with the same date', async () => {
            const date = new Date('2026-03-14');

            const rate1 = await Rate.create({
                date,
                vencob: 45.50,
                ctbta: 12.75,
                cpwa: 8.25,
            });

            const rate2 = await Rate.create({
                date,
                vencob: 50.00,
                ctbta: 15.00,
                cpwa: 10.00,
            });

            expect(rate1.id).not.toBe(rate2.id);
            expect(rate2.vencob).toBeDefined();
        });
    });

    describe('Rate Associations', () => {
        it('should have many RateDetails', async () => {
            const henType = await HenType.create({
                code: 'broiler',
                name: 'Broiler',
            });

            const rate = await Rate.create({
                date: new Date('2026-03-14'),
                vencob: 45.50,
                ctbta: 12.75,
                cpwa: 8.25,
            });

            const rateDetail = await RateDetail.create({
                rateId: rate.id,
                henTypeId: henType.id,
                tentativeRate: 120.00,
                avgWeightPerHen: 2.50,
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
        });
    });

    describe('Soft Deletes', () => {
        it('should soft delete a rate', async () => {
            const rate = await Rate.create({
                date: new Date('2026-03-14'),
                vencob: 45.50,
                ctbta: 12.75,
                cpwa: 8.25,
            });

            await rate.destroy();

            const deletedRate = await Rate.findByPk(rate.id, {
                paranoid: false, // Include soft-deleted records
            });

            expect(deletedRate).toBeDefined();
            expect(deletedRate.deletedAt).not.toBeNull();
        });

        it('should exclude soft deleted rates from normal queries', async () => {
            await Rate.create({
                date: new Date('2026-03-14'),
                vencob: 45.50,
                ctbta: 12.75,
                cpwa: 8.25,
            });

            const rate2 = await Rate.create({
                date: new Date('2026-03-15'),
                vencob: 50.00,
                ctbta: 15.00,
                cpwa: 10.00,
            });

            await rate2.destroy();

            const activeRates = await Rate.findAll();

            expect(activeRates.length).toBe(1);
            expect(activeRates[0].date).toEqual(new Date('2026-03-14'));
        });
    });

    describe('Rate Updates', () => {
        it('should update rate fields', async () => {
            const rate = await Rate.create({
                date: new Date('2026-03-14'),
                vencob: 45.50,
                ctbta: 12.75,
                cpwa: 8.25,
            });

            await rate.update({
                vencob: 50.00,
                ctbta: 15.00,
            });

            expect(Number(rate.vencob)).toBe(50.00);
            expect(Number(rate.ctbta)).toBe(15.00);
            expect(Number(rate.cpwa)).toBe(8.25); // unchanged
        });
    });
});
