/**
 * Helper to build paginated queries.
 */
const paginate = (query, page = 1, limit = 20, maxLimit = 50) => {
  const p = Math.max(1, parseInt(page, 10) || 1);
  const l = Math.min(Math.max(1, parseInt(limit, 10) || 20), maxLimit);
  return {
    query: query.skip((p - 1) * l).limit(l),
    page: p,
    limit: l,
  };
};

module.exports = { paginate };
