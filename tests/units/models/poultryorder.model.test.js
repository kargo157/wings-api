/**
 * PoultryOrder Model Unit Tests
 * Tests for PoultryOrder model validations, constraints, and behaviors
 */

const { PoultryOrder, PoultryFarm, Vehicle } = require('../../../models');

let testPoultryFarm;
let testVehicle;

describe('PoultryOrder Model - Unit Tests', () => {
    // Create test parent records before each test
    beforeEach(async () => {
        testPoultryFarm = await PoultryFarm.create({
            code: `FARM_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
            name: 'Test Poultry Farm',
            location: 'Test Location',
        });

        testVehicle = await Vehicle.create({
            registrationNumber: `TN01AB${Date.now() + Math.random().toString(36).substring(2, 7).toString().slice(-4)}`,
            vehicleType: 'truck',
            model: 'Test Model',
        });
    });

    describe('Model Configuration', () => {
        it('should have correct table name', () => {
            expect(PoultryOrder.tableName).toBe('poultry_orders');
        });

        it('should have timestamps enabled', () => {
            expect(PoultryOrder.options.timestamps).toBe(true);
        });
    });

    describe('Field Validations', () => {
        it('poultryOrderCode should be required and unique', () => {
            const field = PoultryOrder.rawAttributes.poultryOrderCode;
            expect(field.allowNull).toBe(false);
            expect(field.unique).toBe(true);
        });

        it('date should be required with default NOW', () => {
            const field = PoultryOrder.rawAttributes.date;
            expect(field.allowNull).toBe(false);
        });

        it('poultryFarmId should be required', () => {
            const field = PoultryOrder.rawAttributes.poultryFarmId;
            expect(field.allowNull).toBe(false);
        });

        it('poultryFarmName should be required', () => {
            const field = PoultryOrder.rawAttributes.poultryFarmName;
            expect(field.allowNull).toBe(false);
        });

        it('vehicleId should be optional', () => {
            const field = PoultryOrder.rawAttributes.vehicleId;
            expect(field.allowNull).toBe(true);
        });

        it('registrationNumber should be optional', () => {
            const field = PoultryOrder.rawAttributes.registrationNumber;
            expect(field.allowNull).toBe(true);
        });

        it('birds should be required with min value 1', () => {
            const field = PoultryOrder.rawAttributes.birds;
            expect(field.allowNull).toBe(false);
            expect(field.validate.min).toBe(1);
            expect(field.validate.isInt).toBe(true);
        });

        it('totalWeight should be required with min value 0.01', () => {
            const field = PoultryOrder.rawAttributes.totalWeight;
            expect(field.allowNull).toBe(false);
            expect(field.validate.min).toBe(0.01);
        });

        it('deliveredWeight should be optional with min value 0', () => {
            const field = PoultryOrder.rawAttributes.deliveredWeight;
            expect(field.allowNull).toBe(true);
            expect(field.validate.min).toBe(0);
        });

        it('tentativePrice should be required with min value 0', () => {
            const field = PoultryOrder.rawAttributes.tentativePrice;
            expect(field.allowNull).toBe(false);
            expect(field.validate.min).toBe(0);
        });

        it('billingPrice should be required with min value 0', () => {
            const field = PoultryOrder.rawAttributes.billingPrice;
            expect(field.allowNull).toBe(false);
            expect(field.validate.min).toBe(0);
        });
    });

    describe('Virtual Fields', () => {
        it('averageBirdWeight should be a virtual field', () => {
            const field = PoultryOrder.rawAttributes.averageBirdWeight;
            expect(field.type.key).toBe('VIRTUAL');
        });

        it('tentativeAmount should be a virtual field', () => {
            const field = PoultryOrder.rawAttributes.tentativeAmount;
            expect(field.type.key).toBe('VIRTUAL');
        });

        it('sinkagePercent should be a virtual field', () => {
            const field = PoultryOrder.rawAttributes.sinkagePercent;
            expect(field.type.key).toBe('VIRTUAL');
        });

        it('sinkageAmount should be a virtual field', () => {
            const field = PoultryOrder.rawAttributes.sinkageAmount;
            expect(field.type.key).toBe('VIRTUAL');
        });

        it('billingAmount should be a virtual field', () => {
            const field = PoultryOrder.rawAttributes.billingAmount;
            expect(field.type.key).toBe('VIRTUAL');
        });

        it('difference should be a virtual field', () => {
            const field = PoultryOrder.rawAttributes.difference;
            expect(field.type.key).toBe('VIRTUAL');
        });
    });

    describe('Create Operation - Positive Case', () => {
        it('should create poultry order with required fields', async () => {
            const data = {
                poultryOrderCode: `PO_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
                poultryFarmId: testPoultryFarm.id,
                poultryFarmName: 'Test Farm',
                birds: 1000,
                totalWeight: 2500.50,
                tentativePrice: 185.00,
                billingPrice: 190.00,
            };

            const order = await PoultryOrder.create(data);

            expect(order).toHaveProperty('id');
            expect(order.poultryOrderCode).toBe(data.poultryOrderCode);
            expect(order.birds).toBe(data.birds);
            expect(parseFloat(order.totalWeight)).toBe(data.totalWeight);
        });

        it('should create poultry order with optional vehicleId', async () => {
            const data = {
                poultryOrderCode: `PO_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
                poultryFarmId: testPoultryFarm.id,
                poultryFarmName: 'Test Farm',
                vehicleId: testVehicle.id,
                registrationNumber: 'TN01AB1234',
                birds: 500,
                totalWeight: 1250.00,
                tentativePrice: 180.00,
                billingPrice: 185.00,
            };

            const order = await PoultryOrder.create(data);

            expect(order.vehicleId).toBe(data.vehicleId);
            expect(order.registrationNumber).toBe(data.registrationNumber);
        });
    });

    describe('Create Operation - Negative Cases', () => {
        it('should reject order without poultryOrderCode', async () => {
            await expect(
                PoultryOrder.create({
                    poultryFarmId: testPoultryFarm.id,
                    poultryFarmName: 'Test Farm',
                    birds: 1000,
                    totalWeight: 2500.00,
                    tentativePrice: 185.00,
                    billingPrice: 190.00,
                })
            ).rejects.toThrow();
        });

        it('should reject order without poultryFarmId', async () => {
            await expect(
                PoultryOrder.create({
                    poultryOrderCode: `PO_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
                    poultryFarmName: 'Test Farm',
                    birds: 1000,
                    totalWeight: 2500.00,
                    tentativePrice: 185.00,
                    billingPrice: 190.00,
                })
            ).rejects.toThrow();
        });

        it('should reject order without birds', async () => {
            await expect(
                PoultryOrder.create({
                    poultryOrderCode: `PO_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
                    poultryFarmId: testPoultryFarm.id,
                    poultryFarmName: 'Test Farm',
                    totalWeight: 2500.00,
                    tentativePrice: 185.00,
                    billingPrice: 190.00,
                })
            ).rejects.toThrow();
        });

        it('should reject order with birds less than 1', async () => {
            await expect(
                PoultryOrder.create({
                    poultryOrderCode: `PO_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
                    poultryFarmId: testPoultryFarm.id,
                    poultryFarmName: 'Test Farm',
                    birds: 0,
                    totalWeight: 2500.00,
                    tentativePrice: 185.00,
                    billingPrice: 190.00,
                })
            ).rejects.toThrow();
        });

        it('should reject order without totalWeight', async () => {
            await expect(
                PoultryOrder.create({
                    poultryOrderCode: `PO_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
                    poultryFarmId: testPoultryFarm.id,
                    poultryFarmName: 'Test Farm',
                    birds: 1000,
                    tentativePrice: 185.00,
                    billingPrice: 190.00,
                })
            ).rejects.toThrow();
        });

        it('should reject duplicate poultryOrderCode', async () => {
            const code = `PO_${Date.now() + Math.random().toString(36).substring(2, 7)}`;
            await PoultryOrder.create({
                poultryOrderCode: code,
                poultryFarmId: testPoultryFarm.id,
                poultryFarmName: 'Test Farm',
                birds: 1000,
                totalWeight: 2500.00,
                tentativePrice: 185.00,
                billingPrice: 190.00,
            });

            await expect(
                PoultryOrder.create({
                    poultryOrderCode: code,
                    poultryFarmId: testPoultryFarm.id,
                    poultryFarmName: 'Another Farm',
                    birds: 500,
                    totalWeight: 1200.00,
                    tentativePrice: 180.00,
                    billingPrice: 185.00,
                })
            ).rejects.toThrow();
        });

        it('should reject empty poultryOrderCode', async () => {
            await expect(
                PoultryOrder.create({
                    poultryOrderCode: '',
                    poultryFarmId: testPoultryFarm.id,
                    poultryFarmName: 'Test Farm',
                    birds: 1000,
                    totalWeight: 2500.00,
                    tentativePrice: 185.00,
                    billingPrice: 190.00,
                })
            ).rejects.toThrow();
        });
    });

    describe('Virtual Field Calculations', () => {
        it('should calculate averageBirdWeight correctly', async () => {
            const order = await PoultryOrder.create({
                poultryOrderCode: `PO_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
                poultryFarmId: testPoultryFarm.id,
                poultryFarmName: 'Test Farm',
                birds: 1000,
                totalWeight: 2500.00,
                tentativePrice: 185.00,
                billingPrice: 190.00,
            });

            expect(order.averageBirdWeight).toBe('2.50');
        });

        it('should calculate tentativeAmount correctly', async () => {
            const order = await PoultryOrder.create({
                poultryOrderCode: `PO_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
                poultryFarmId: testPoultryFarm.id,
                poultryFarmName: 'Test Farm',
                birds: 1000,
                totalWeight: 2500.00,
                tentativePrice: 185.00,
                billingPrice: 190.00,
            });

            expect(order.tentativeAmount).toBe('462500.00');
        });

        it('should calculate billingAmount correctly', async () => {
            const order = await PoultryOrder.create({
                poultryOrderCode: `PO_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
                poultryFarmId: testPoultryFarm.id,
                poultryFarmName: 'Test Farm',
                birds: 1000,
                totalWeight: 2500.00,
                tentativePrice: 185.00,
                billingPrice: 190.00,
            });

            expect(order.billingAmount).toBe('475000.00');
        });

        it('should calculate difference correctly', async () => {
            const order = await PoultryOrder.create({
                poultryOrderCode: `PO_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
                poultryFarmId: testPoultryFarm.id,
                poultryFarmName: 'Test Farm',
                birds: 1000,
                totalWeight: 2500.00,
                tentativePrice: 185.00,
                billingPrice: 190.00,
            });

            expect(order.difference).toBe('12500.00');
        });

        it('should calculate sinkagePercent correctly', async () => {
            const order = await PoultryOrder.create({
                poultryOrderCode: `PO_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
                poultryFarmId: testPoultryFarm.id,
                poultryFarmName: 'Test Farm',
                birds: 1000,
                totalWeight: 2500.00,
                deliveredWeight: 2400.00,
                tentativePrice: 185.00,
                billingPrice: 190.00,
            });

            expect(order.sinkagePercent).toBe('4.00');
        });

        it('should calculate sinkageAmount correctly', async () => {
            const order = await PoultryOrder.create({
                poultryOrderCode: `PO_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
                poultryFarmId: testPoultryFarm.id,
                poultryFarmName: 'Test Farm',
                birds: 1000,
                totalWeight: 2500.00,
                deliveredWeight: 2400.00,
                tentativePrice: 185.00,
                billingPrice: 190.00,
            });

            // billingAmount = 475000, sinkagePercent = 4%
            // sinkageAmount = 475000 * 0.04 = 19000
            expect(order.sinkageAmount).toBe('19000.00');
        });

        it('should return null for averageBirdWeight when birds is 0', async () => {
            const order = PoultryOrder.build({
                poultryOrderCode: `PO_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
                poultryFarmId: testPoultryFarm.id,
                poultryFarmName: 'Test Farm',
                birds: 0,
                totalWeight: 2500.00,
                tentativePrice: 185.00,
                billingPrice: 190.00,
            });

            expect(order.averageBirdWeight).toBeNull();
        });

        it('should return null for sinkagePercent when deliveredWeight is missing', async () => {
            const order = await PoultryOrder.create({
                poultryOrderCode: `PO_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
                poultryFarmId: testPoultryFarm.id,
                poultryFarmName: 'Test Farm',
                birds: 1000,
                totalWeight: 2500.00,
                tentativePrice: 185.00,
                billingPrice: 190.00,
            });

            expect(order.sinkagePercent).toBeNull();
        });
    });

    describe('Read Operations - Positive Case', () => {
        it('should find poultry order by primary key', async () => {
            const created = await PoultryOrder.create({
                poultryOrderCode: `PO_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
                poultryFarmId: testPoultryFarm.id,
                poultryFarmName: 'Test Farm',
                birds: 1000,
                totalWeight: 2500.00,
                tentativePrice: 185.00,
                billingPrice: 190.00,
            });

            const found = await PoultryOrder.findByPk(created.id);

            expect(found).toBeDefined();
            expect(found.id).toBe(created.id);
            expect(found.poultryOrderCode).toBe(created.poultryOrderCode);
        });
    });

    describe('Read Operations - Negative Case', () => {
        it('should return null for non-existent order', async () => {
            const found = await PoultryOrder.findByPk(99999);
            expect(found).toBeNull();
        });
    });

    describe('Update Operation - Positive Case', () => {
        it('should update poultry order fields', async () => {
            const order = await PoultryOrder.create({
                poultryOrderCode: `PO_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
                poultryFarmId: testPoultryFarm.id,
                poultryFarmName: 'Original Farm',
                birds: 1000,
                totalWeight: 2500.00,
                tentativePrice: 185.00,
                billingPrice: 190.00,
            });

            await order.update({
                birds: 1200,
                totalWeight: 3000.00,
                deliveredWeight: 2950.00,
                billingPrice: 195.00,
            });

            expect(order.birds).toBe(1200);
            expect(parseFloat(order.totalWeight)).toBe(3000.00);
            expect(parseFloat(order.deliveredWeight)).toBe(2950.00);
            expect(parseFloat(order.billingPrice)).toBe(195.00);
        });
    });

    describe('Update Operation - Negative Case', () => {
        it('should reject update with duplicate poultryOrderCode', async () => {
            const code1 = `PO_${Date.now() + Math.random().toString(36).substring(2, 7)}`;
            const code2 = `PO_${Date.now() + Math.random().toString(36).substring(2, 7) + 1}`;

            const order1 = await PoultryOrder.create({
                poultryOrderCode: code1,
                poultryFarmId: testPoultryFarm.id,
                poultryFarmName: 'Farm 1',
                birds: 1000,
                totalWeight: 2500.00,
                tentativePrice: 185.00,
                billingPrice: 190.00,
            });

            await PoultryOrder.create({
                poultryOrderCode: code2,
                poultryFarmId: testPoultryFarm.id,
                poultryFarmName: 'Farm 2',
                birds: 500,
                totalWeight: 1200.00,
                tentativePrice: 180.00,
                billingPrice: 185.00,
            });

            await expect(order1.update({ poultryOrderCode: code2 })).rejects.toThrow();
        });
    });

    describe('Delete Operation - Positive Case', () => {
        it('should delete poultry order successfully', async () => {
            const order = await PoultryOrder.create({
                poultryOrderCode: `PO_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
                poultryFarmId: testPoultryFarm.id,
                poultryFarmName: 'Delete Me Farm',
                birds: 1000,
                totalWeight: 2500.00,
                tentativePrice: 185.00,
                billingPrice: 190.00,
            });

            const id = order.id;
            await order.destroy();

            const deleted = await PoultryOrder.findByPk(id);
            expect(deleted).toBeNull();
        });
    });

    describe('Delete Operation - Negative Case', () => {
        it('should not find order after deletion', async () => {
            const order = await PoultryOrder.create({
                poultryOrderCode: `PO_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
                poultryFarmId: testPoultryFarm.id,
                poultryFarmName: 'Temporary Farm',
                birds: 1000,
                totalWeight: 2500.00,
                tentativePrice: 185.00,
                billingPrice: 190.00,
            });

            await order.destroy();

            const found = await PoultryOrder.findByPk(order.id);
            expect(found).toBeNull();
        });
    });
});
