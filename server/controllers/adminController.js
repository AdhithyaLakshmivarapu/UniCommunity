const adminLogService = require('../services/adminLogService');
const { User, Post, Answer, Forum, Report } = require('../models');
const config = require('../config');

const getLogs = async (req, res, next) => {
  try {
    const result = await adminLogService.list(req.query);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

const getDashboard = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalPosts,
      totalAnswers,
      totalForums,
      openReports,
      suspendedUsers,
      bannedUsers,
      pendingUsers,
    ] = await Promise.all([
      User.countDocuments(),
      Post.countDocuments({ status: config.contentStatus.ACTIVE }),
      Answer.countDocuments({ status: config.contentStatus.ACTIVE }),
      Forum.countDocuments({ isActive: true }),
      Report.countDocuments({ status: 'open' }),
      User.countDocuments({ status: config.userStatus.SUSPENDED }),
      User.countDocuments({ status: config.userStatus.BANNED }),
      User.countDocuments({ status: config.userStatus.PENDING }),
    ]);

    res.json({
      success: true,
      data: {
        totalUsers,
        totalPosts,
        totalAnswers,
        totalForums,
        openReports,
        suspendedUsers,
        bannedUsers,
        pendingUsers,
      },
    });
  } catch (err) {
    next(err);
  }
};

const listUsers = async (req, res, next) => {
  try {
    const { paginate } = require('../utils/paginate');
    const filter = {};
    if (req.query.role) filter.role = req.query.role;
    if (req.query.status) filter.status = req.query.status;
    if (req.query.q) {
      const escaped = req.query.q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [
        { name: { $regex: escaped, $options: 'i' } },
        { email: { $regex: escaped, $options: 'i' } },
      ];
    }

    const query = User.find(filter).sort({ createdAt: -1 });
    const { query: paginatedQuery, page: p, limit: l } = paginate(
      query, req.query.page, req.query.limit, config.maxPageSize
    );
    const [users, total] = await Promise.all([
      paginatedQuery,
      User.countDocuments(filter),
    ]);
    res.json({ success: true, data: { users, page: p, limit: l, total } });
  } catch (err) {
    next(err);
  }
};

module.exports = { getLogs, getDashboard, listUsers };
