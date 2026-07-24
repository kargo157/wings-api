const {
    vehicleMileage,
    latestDieselPrice,
    vehicleFuelCostPerKm,
    fleetFuelCostPerKm,
    buildFuelContext,
    deliveryDistanceKm,
    orderFuelFields,
} = require('../../../utils/fuelEstimate');

// A truck that travelled 100→200 km on 2 refills → 100 km, and burned
// (475/95)+(500/100)=5+5=10 L → mileage 10 km/L; latest price ₹100/L.
const vehicleA = {
    id: 1,
    diesel: [
        { date: '2026-01-01', amount: 475, amountPerLiter: 95, vehicleKM: 100 },
        { date: '2026-02-01', amount: 500, amountPerLiter: 100, vehicleKM: 200 },
    ],
};
// No usable data (single reading, no price) → mileage/rate null.
const vehicleB = { id: 2, diesel: [{ date: '2026-01-01', amount: 400, vehicleKM: 500 }] };

describe('fuelEstimate util', () => {
    test('vehicleMileage computes km/L from odometer + liters', () => {
        expect(vehicleMileage(vehicleA.diesel)).toBeCloseTo(10, 5);
        expect(vehicleMileage(vehicleB.diesel)).toBeNull();
        expect(vehicleMileage(null)).toBeNull();
    });

    test('latestDieselPrice picks the most recent priced entry', () => {
        expect(latestDieselPrice(vehicleA.diesel)).toBe(100);
        expect(latestDieselPrice(vehicleB.diesel)).toBeNull();
    });

    test('vehicleFuelCostPerKm = latest ₹/L ÷ mileage', () => {
        expect(vehicleFuelCostPerKm(vehicleA)).toBeCloseTo(10, 5); // 100 / 10
        expect(vehicleFuelCostPerKm(vehicleB)).toBeNull();
        expect(vehicleFuelCostPerKm(null)).toBeNull();
    });

    test('fleetFuelCostPerKm = total fuel ÷ total km', () => {
        // Fleet: A contributes ₹975 fuel over 100 km; B has 1 reading (0 km).
        expect(fleetFuelCostPerKm([vehicleA, vehicleB])).toBeCloseTo(9.75, 5);
        expect(fleetFuelCostPerKm([vehicleB])).toBeNull();
    });

    test('deliveryDistanceKm = max(0, end − start)', () => {
        expect(deliveryDistanceKm({ startKm: '1000', endKm: '1170' })).toBe(170);
        expect(deliveryDistanceKm({ startKm: 500, endKm: 400 })).toBe(0);
        expect(deliveryDistanceKm(null)).toBe(0);
    });

    test('orderFuelFields uses the assigned vehicle rate', () => {
        const ctx = buildFuelContext([vehicleA, vehicleB]);
        const fuel = orderFuelFields(170, 1, ctx);
        expect(fuel.fuelCostPerKm).toBeCloseTo(10, 5);
        expect(fuel.estimatedFuelCost).toBeCloseTo(1700, 5); // 170 × 10
        expect(fuel.fuelRateSource).toBe('vehicle');
    });

    test('orderFuelFields falls back to the fleet rate when the vehicle has no data', () => {
        const ctx = buildFuelContext([vehicleA, vehicleB]);
        const fuel = orderFuelFields(100, 2, ctx); // vehicle B → null → fleet 9.75
        expect(fuel.fuelCostPerKm).toBeCloseTo(9.75, 5);
        expect(fuel.estimatedFuelCost).toBeCloseTo(975, 5);
        expect(fuel.fuelRateSource).toBe('fleet');
    });

    test('orderFuelFields returns null estimate when distance is 0', () => {
        const ctx = buildFuelContext([vehicleA]);
        const fuel = orderFuelFields(0, 1, ctx);
        expect(fuel.distanceKm).toBe(0);
        expect(fuel.estimatedFuelCost).toBeNull();
    });
});
