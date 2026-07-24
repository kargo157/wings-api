/**
 * Fuel-cost estimation for poultry orders — the single source of truth (backend).
 *
 * All inputs already exist, no new columns:
 *  - distance ← DeliveryExpense (endKm − startKm) for the order
 *  - ₹/km     ← the assigned vehicle's mileage: latest diesel ₹/L ÷ mileage (km/L)
 *  - estimate ← distance × ₹/km   (advisory — never folded into netMargin)
 */

const toArray = (diesel) => (Array.isArray(diesel) ? diesel : []);

/** Mileage (km/L) from a vehicle's diesel history. */
const vehicleMileage = (diesel) => {
    const arr = toArray(diesel);
    const liters = arr.reduce((sum, d) => {
        const amount = Number(d.amount);
        const perLiter = Number(d.amountPerLiter);
        return amount > 0 && perLiter > 0 ? sum + amount / perLiter : sum;
    }, 0);
    const odo = arr.map((d) => Number(d.vehicleKM)).filter((k) => Number.isFinite(k) && k > 0);
    const kmTraveled = odo.length >= 2 ? Math.max(...odo) - Math.min(...odo) : 0;
    return liters > 0 && kmTraveled > 0 ? kmTraveled / liters : null;
};

/** Most recent diesel price (₹/L) recorded for a vehicle. */
const latestDieselPrice = (diesel) => {
    const priced = toArray(diesel).filter((d) => Number(d.amountPerLiter) > 0);
    if (priced.length === 0) { return null; }
    const latest = priced.reduce((a, b) => (new Date(b.date || 0) > new Date(a.date || 0) ? b : a));
    return Number(latest.amountPerLiter);
};

/** ₹/km for one vehicle: current diesel ₹/L ÷ its mileage (km/L). Null if data is insufficient. */
const vehicleFuelCostPerKm = (vehicle) => {
    if (!vehicle) { return null; }
    const mileage = vehicleMileage(vehicle.diesel);
    const price = latestDieselPrice(vehicle.diesel);
    if (!mileage || !price) { return null; }
    return price / mileage;
};

/**
 * Fleet fallback ₹/km: total fuel spend ÷ total km traveled.
 * Only trucks with measurable distance (≥2 odometer readings) are averaged, so a
 * truck whose fuel is logged but whose km can't be derived doesn't inflate the rate.
 */
const fleetFuelCostPerKm = (vehicles = []) => {
    let fuel = 0;
    let km = 0;
    for (const v of vehicles) {
        const arr = toArray(v.diesel);
        const odo = arr.map((d) => Number(d.vehicleKM)).filter((k) => Number.isFinite(k) && k > 0);
        const kmTraveled = odo.length >= 2 ? Math.max(...odo) - Math.min(...odo) : 0;
        if (kmTraveled > 0) {
            fuel += arr.reduce((sum, d) => sum + (Number(d.amount) || 0), 0);
            km += kmTraveled;
        }
    }
    return km > 0 ? fuel / km : null;
};

/** Precompute ₹/km per vehicle + a fleet fallback rate, from all vehicles. */
const buildFuelContext = (vehicles = []) => {
    const rateByVehicleId = new Map();
    for (const v of vehicles) { rateByVehicleId.set(v.id, vehicleFuelCostPerKm(v)); }
    return { rateByVehicleId, fleetRate: fleetFuelCostPerKm(vehicles) };
};

/** Trip distance (km) from a delivery-expense record's odometer readings. */
const deliveryDistanceKm = (expense) => {
    if (!expense) { return 0; }
    const start = Number(expense.startKm);
    const end = Number(expense.endKm);
    return Number.isFinite(start) && Number.isFinite(end) ? Math.max(0, end - start) : 0;
};

const round2 = (n) => (n === null || n === undefined ? null : Number(Number(n).toFixed(2)));

const EMPTY_FUEL_CONTEXT = { rateByVehicleId: new Map(), fleetRate: null };

/**
 * Fuel fields for one order — assigned-vehicle rate with fleet fallback.
 * @returns {{distanceKm:number, fuelCostPerKm:number|null, estimatedFuelCost:number|null, fuelRateSource:'vehicle'|'fleet'|'none'}}
 */
const orderFuelFields = (distanceKm, vehicleId, ctx = EMPTY_FUEL_CONTEXT) => {
    let rate = vehicleId !== null && vehicleId !== undefined && ctx.rateByVehicleId.has(vehicleId)
        ? ctx.rateByVehicleId.get(vehicleId)
        : null;
    let fuelRateSource = 'vehicle';
    if (rate === null || rate === undefined) {
        rate = ctx.fleetRate;
        fuelRateSource = rate === null || rate === undefined ? 'none' : 'fleet';
    }
    const estimatedFuelCost = rate !== null && rate !== undefined && distanceKm > 0 ? round2(distanceKm * rate) : null;
    return {
        distanceKm: round2(distanceKm) || 0,
        fuelCostPerKm: round2(rate),
        estimatedFuelCost,
        fuelRateSource,
    };
};

module.exports = {
    vehicleMileage,
    latestDieselPrice,
    vehicleFuelCostPerKm,
    fleetFuelCostPerKm,
    buildFuelContext,
    deliveryDistanceKm,
    orderFuelFields,
    EMPTY_FUEL_CONTEXT,
};
