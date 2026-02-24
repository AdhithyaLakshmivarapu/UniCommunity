const { AdminLog } = require('../models');
const { paginate } = require('../utils/paginate');
const config = require('../config');

/**
 * Log an admin action (fire-and-forget safe).
 */
const log = async ({ adminId, action, targetType, targetId, details }) => {
  try {
    const entry = await AdminLog.create({
      adminId,
      action,
      targetType: targetType || null,
      targetId: targetId || null,
      details: details || null,
    });
    return entry;
  } catch (err) {
    console.error('[AdminLog] log failed:', err.message);
    return null;
  }
};

/**
 * List admin logs (paginated).
 */
const list = async ({ page, limit }) => {
  const query = AdminLog.find()
    .populate('adminId', 'name email')
    .sort({ createdAt: -1 });

  const { query: paginatedQuery, page: p, limit: l } = paginate(
    query, page, limit, config.maxPageSize
  );
  const [logs, total] = await Promise.all([
    paginatedQuery,
    AdminLog.countDocuments(),
  ]);
  return { logs, page: p, limit: l, total };
};

module.exports = { log, list };
