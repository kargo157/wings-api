const { RateName, HenType } = require('../models');
const catchAsync = require('../utils/catchAsync');
const ApiError = require('../utils/ApiError');

/**
 * Registers every name in `names` into the rate_names registry.
 * Case-insensitive: 'tentative price' won't duplicate 'Tentative Price' —
 * the first spelling stored wins. A name matching an existing row's alias
 * is also skipped (it's the same rate under an old spelling). Never throws;
 * the registry is a convenience and must not fail the hen type save that
 * triggered it.
 *
 * @param {string[]} names - rate names from a hen type's rates array
 */
const syncRateNames = async (names) => {
    if (!Array.isArray(names) || names.length === 0) return;

    try {
        const existing = await RateName.findAll({ attributes: ['name', 'aliases'], raw: true });
        const known = new Set();
        existing.forEach((r) => {
            known.add(r.name.toLowerCase());
            (r.aliases || []).forEach((a) => known.add(String(a).toLowerCase()));
        });

        const toCreate = [];
        names.forEach((name) => {
            const trimmed = String(name || '').trim();
            if (trimmed && !known.has(trimmed.toLowerCase())) {
                known.add(trimmed.toLowerCase());
                toCreate.push({ name: trimmed });
            }
        });

        if (toCreate.length > 0) {
            await RateName.bulkCreate(toCreate, { ignoreDuplicates: true });
        }
    } catch (error) {
        console.error('Failed to sync rate names registry:', error);
    }
};

/**
 * GET /api/rate-names — every rate name ever used, for suggestions
 */
const getAllRateNames = catchAsync(async (req, res) => {
    const rateNames = await RateName.findAll({ order: [['name', 'ASC']] });
    res.status(200).json({
        success: true,
        count: rateNames.length,
        data: rateNames,
    });
});

/**
 * POST /api/rate-names — add a name to the registry manually
 */
const createRateName = catchAsync(async (req, res) => {
    const name = String(req.body.name || '').trim();

    const all = await RateName.findAll({ attributes: ['name', 'aliases'], raw: true });
    const clash = all.find((r) =>
        r.name.toLowerCase() === name.toLowerCase() ||
        (r.aliases || []).some((a) => String(a).toLowerCase() === name.toLowerCase()));
    if (clash) {
        throw new ApiError(400, `'${name}' already exists in the registry (as '${clash.name}' or one of its previous names)`);
    }

    const rateName = await RateName.create({ name });
    res.status(201).json({
        success: true,
        data: rateName,
    });
});

/**
 * PUT /api/rate-names/:id — rename a rate name.
 *
 * Safe by design:
 *  - the old spelling is kept in `aliases`, and price lookups resolve
 *    through aliases, so existing rate_details rows (which keep their
 *    original key) and every calculation still work unchanged;
 *  - hen types referencing the old name are updated to the new one, so
 *    forms and future rates use the new spelling;
 *  - historical rates are never rewritten.
 */
const updateRateName = catchAsync(async (req, res) => {
    const rateName = await RateName.findByPk(req.params.id);
    if (!rateName) {
        throw new ApiError(404, 'Rate name not found');
    }

    const newName = String(req.body.name || '').trim();
    const oldName = rateName.name;

    if (newName.toLowerCase() !== oldName.toLowerCase()) {
        const others = await RateName.findAll({ attributes: ['id', 'name', 'aliases'], raw: true });
        const clash = others.find((r) =>
            r.id !== rateName.id && (
                r.name.toLowerCase() === newName.toLowerCase() ||
                (r.aliases || []).some((a) => String(a).toLowerCase() === newName.toLowerCase())
            ));
        if (clash) {
            throw new ApiError(400, `'${newName}' already exists in the registry (as '${clash.name}' or one of its previous names)`);
        }
    }

    if (newName === oldName) {
        return res.status(200).json({ success: true, data: rateName });
    }

    // Keep the old spelling as an alias; drop the new spelling from aliases
    // if it was one (renaming back to a previous name)
    const aliases = (rateName.aliases || [])
        .filter((a) => String(a).toLowerCase() !== newName.toLowerCase());
    if (!aliases.some((a) => String(a).toLowerCase() === oldName.toLowerCase())) {
        aliases.push(oldName);
    }

    await rateName.update({ name: newName, aliases });

    // Propagate to hen types so forms and future rates use the new spelling.
    // Historical rate_details are deliberately left untouched.
    const henTypes = await HenType.findAll();
    for (const henType of henTypes) {
        const rates = Array.isArray(henType.rates) ? henType.rates : [];
        if (rates.some((r) => String(r).toLowerCase() === oldName.toLowerCase())) {
            const updated = rates.map((r) =>
                String(r).toLowerCase() === oldName.toLowerCase() ? newName : r);
            await henType.update({ rates: updated });
        }
    }

    res.status(200).json({
        success: true,
        data: rateName,
    });
});

module.exports = {
    getAllRateNames,
    createRateName,
    updateRateName,
    syncRateNames,
};
