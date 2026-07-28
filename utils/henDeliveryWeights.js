/**
 * Reading per-hen-type weights out of a Delivery's `henDeliveries` JSON.
 *
 * Stored shape is an array keyed by hen type *name*:
 *   [{ henType: 'Broiler', quantity: 60, totalWeightKg: 60 }, ...]
 *
 * Older rows may use `weight`/`weightKg` instead of `totalWeightKg`, and a few
 * may hold a bare object rather than an array — both are tolerated here so the
 * callers stay simple.
 */

/**
 * Normalizes a delivery's henDeliveries into a flat array of entries.
 *
 * @param {object} delivery - a Delivery instance or plain object
 * @returns {{henTypeName: string, quantity: number, weightKg: number}[]}
 */
const parseHenDeliveries = (delivery) => {
    if (!delivery || !delivery.henDeliveries) return [];

    let raw = delivery.henDeliveries;
    if (typeof raw === 'string') {
        try {
            raw = JSON.parse(raw);
        } catch (e) {
            return [];
        }
    }

    const list = Array.isArray(raw) ? raw : [raw];

    return list
        .filter((d) => d && typeof d === 'object')
        .map((d) => {
            const weight = parseFloat(d.totalWeightKg ?? d.weight ?? d.weightKg ?? 0);
            const quantity = parseInt(d.quantity ?? d.birdCount ?? 0, 10);
            return {
                henTypeName: String(d.henType || '').trim(),
                quantity: Number.isNaN(quantity) ? 0 : quantity,
                weightKg: Number.isNaN(weight) ? 0 : weight,
            };
        });
};

/**
 * Total delivered kg across every hen type — the pre-existing behaviour.
 *
 * @param {object} delivery
 * @returns {number}
 */
const totalDeliveredKg = (delivery) => parseHenDeliveries(delivery)
    .reduce((sum, e) => sum + e.weightKg, 0);

/**
 * True when an entry's hen type name matches the given HenType, comparing
 * against both `name` and `code` case-insensitively — the same matching rule
 * priceCalculations.findDetailForOrder uses.
 *
 * @param {{henTypeName: string}} entry
 * @param {object} henType - a HenType instance or { code, name }
 * @returns {boolean}
 */
const entryMatchesHenType = (entry, henType) => {
    if (!henType) return false;
    const wanted = String(entry.henTypeName || '').toUpperCase();
    if (!wanted) return false;
    return wanted === String(henType.code || '').toUpperCase()
        || wanted === String(henType.name || '').toUpperCase();
};

/**
 * Delivered kg for one hen type only.
 *
 * This is what keeps a multi-hen-type shop order from dumping every type's
 * weight onto a single poultry order.
 *
 * @param {object} delivery
 * @param {object} henType - a HenType instance or { code, name }
 * @returns {number}
 */
const deliveredKgForHenType = (delivery, henType) => parseHenDeliveries(delivery)
    .filter((e) => entryMatchesHenType(e, henType))
    .reduce((sum, e) => sum + e.weightKg, 0);

/**
 * Delivered birds for one hen type only.
 *
 * @param {object} delivery
 * @param {object} henType
 * @returns {number}
 */
const deliveredBirdsForHenType = (delivery, henType) => parseHenDeliveries(delivery)
    .filter((e) => entryMatchesHenType(e, henType))
    .reduce((sum, e) => sum + e.quantity, 0);

module.exports = {
    parseHenDeliveries,
    totalDeliveredKg,
    entryMatchesHenType,
    deliveredKgForHenType,
    deliveredBirdsForHenType,
};
