/**
 * Capitalizes the first letter of a string.
 * @param {string} string 
 * @returns {string}
 */
const capitalizeFirstLetter = (string) => {
    if (!string || typeof string !== 'string') return string;
    const trimmed = string.trim();
    if (trimmed.length === 0) return string;
    return trimmed.charAt(0).toUpperCase() + trimmed.slice(1).toLowerCase();
};

/**
 * Creates a Sequelize setter for ENUM fields to ensure TitleCase.
 * @param {string} fieldName 
 * @returns {Function}
 */
const setEnumCaseInsensitive = (fieldName) => {
    return function (value) {
        if (value && typeof value === 'string') {
            const transformed = capitalizeFirstLetter(value);
            this.setDataValue(fieldName, transformed);
        } else {
            this.setDataValue(fieldName, value);
        }
    };
};

module.exports = {
    capitalizeFirstLetter,
    setEnumCaseInsensitive,
};
