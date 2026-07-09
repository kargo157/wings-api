const { Op } = require('sequelize');

/**
 * Build a Sequelize range condition from startDate/endDate query params.
 * Dates are inclusive; endDate covers the whole day.
 * Returns null when neither param is provided.
 */
const buildDateRange = (startDate, endDate, { dateOnly = false } = {}) => {
    if (!startDate && !endDate) return null;
    const range = {};
    if (startDate) {
        range[Op.gte] = dateOnly ? startDate : new Date(`${startDate}T00:00:00`);
    }
    if (endDate) {
        range[Op.lte] = dateOnly ? endDate : new Date(`${endDate}T23:59:59.999`);
    }
    return range;
};

/**
 * Parse optional page/limit query params.
 * Returns null when pagination is not requested (keeps existing
 * return-everything behaviour backwards compatible).
 */
const buildPagination = (page, limit) => {
    if (page === undefined && limit === undefined) return null;
    const parsedLimit = Math.min(Math.max(parseInt(limit, 10) || 50, 1), 500);
    const parsedPage = Math.max(parseInt(page, 10) || 1, 1);
    return {
        limit: parsedLimit,
        offset: (parsedPage - 1) * parsedLimit,
        page: parsedPage,
    };
};

/** Local date as YYYY-MM-DD (avoids UTC shift from toISOString). */
const toLocalDateString = (d) => {
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
};

/**
 * Total bird count from a ShopOrder.orderDetails value.
 * Birds only live inside this JSON — the shop_orders.birdCount column is
 * never populated by the order flow, so never SUM() it in queries.
 */
const sumOrderDetailsBirds = (orderDetails) => {
    let parsed = orderDetails;
    if (typeof parsed === 'string') {
        try { parsed = JSON.parse(parsed); } catch { parsed = []; }
    }
    if (!Array.isArray(parsed)) return 0;
    return parsed.reduce((sum, d) => sum + (parseInt(d.birdCount) || 0), 0);
};

module.exports = { buildDateRange, buildPagination, toLocalDateString, sumOrderDetailsBirds };
