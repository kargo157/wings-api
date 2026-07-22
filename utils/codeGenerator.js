const { Op } = require('sequelize');

/**
 * Generate the next sequential code for a model, e.g. SH001, SH002, ...
 *
 * Scans existing codes matching `${prefix}<digits>` (including soft-deleted
 * rows so a paranoid model never re-issues a code still held by a deleted
 * record) and returns the highest suffix + 1, zero-padded.
 *
 * @param {import('sequelize').ModelStatic} Model  Sequelize model
 * @param {string} prefix                          Code prefix (e.g. 'SH')
 * @param {object} [options]
 * @param {string} [options.field='code']          Column holding the code
 * @param {number} [options.padding=3]             Zero-pad width for the number
 * @param {import('sequelize').Transaction} [options.transaction]
 * @returns {Promise<string>} next code (e.g. 'SH001')
 */
const generateSequentialCode = async (Model, prefix, options = {}) => {
    const { field = 'code', padding = 3, transaction } = options;

    const rows = await Model.findAll({
        where: { [field]: { [Op.like]: `${prefix}%` } },
        attributes: [field],
        paranoid: false, // ignored by non-paranoid models; avoids code reuse otherwise
        transaction,
        raw: true,
    });

    const pattern = new RegExp(`^${prefix}(\\d+)$`);
    let max = 0;
    for (const row of rows) {
        const match = pattern.exec(row[field]);
        if (match) {
            const n = parseInt(match[1], 10);
            if (n > max) { max = n; }
        }
    }

    return `${prefix}${String(max + 1).padStart(padding, '0')}`;
};

/**
 * Create a record, auto-generating a sequential code when none is supplied.
 * Retries on a unique-constraint collision (concurrent inserts racing for the
 * same number). A user-supplied duplicate code is surfaced immediately.
 *
 * @param {import('sequelize').ModelStatic} Model
 * @param {object} data                            Attributes to create
 * @param {object} options
 * @param {string} options.prefix                  Code prefix (e.g. 'SH')
 * @param {string} [options.field='code']
 * @param {number} [options.padding=3]
 * @param {number} [options.maxRetries=5]
 * @returns {Promise<import('sequelize').Model>}
 */
const createWithSequentialCode = async (Model, data, options) => {
    const { prefix, field = 'code', padding = 3, maxRetries = 5 } = options;
    const userSupplied = data[field] !== undefined && data[field] !== null && String(data[field]).trim() !== '';

    for (let attempt = 0; attempt < maxRetries; attempt += 1) {
        const code = userSupplied
            ? data[field]
            : await generateSequentialCode(Model, prefix, { field, padding });

        try {
            return await Model.create({ ...data, [field]: code });
        } catch (err) {
            const isDuplicate = err.name === 'SequelizeUniqueConstraintError';
            // A duplicate the caller typed in should bubble up; only retry when
            // we generated the code and can pick the next number.
            if (isDuplicate && !userSupplied && attempt < maxRetries - 1) {
                continue;
            }
            throw err;
        }
    }

    throw new Error(`Could not generate a unique ${field} for ${Model.name} after ${maxRetries} attempts`);
};

module.exports = {
    generateSequentialCode,
    createWithSequentialCode,
};
