const { Report, Post, Answer } = require('../models');
const AppError = require('../utils/AppError');
const { paginate } = require('../utils/paginate');
const config = require('../config');

/**
 * Create a report.
 */
const createReport = async ({ reporterId, targetType, targetId, reason }) => {
  if (!reporterId || !targetType || !targetId || !reason) {
    throw new AppError('All report fields are required', 400, 'MISSING_FIELDS');
  }

  // Prevent self-report: check content ownership
  if (targetType === 'post') {
    const post = await Post.findById(targetId);
    if (!post) throw new AppError('Post not found', 404, 'POST_NOT_FOUND');
    if (post.authorId.toString() === reporterId) {
      throw new AppError('Cannot report your own content', 400, 'SELF_REPORT');
    }
  } else if (targetType === 'answer') {
    const answer = await Answer.findById(targetId);
    if (!answer) throw new AppError('Answer not found', 404, 'ANSWER_NOT_FOUND');
    if (answer.authorId.toString() === reporterId) {
      throw new AppError('Cannot report your own content', 400, 'SELF_REPORT');
    }
  }

  const report = await Report.create({ reporterId, targetType, targetId, reason });
  return report;
};

/**
 * List reports (admin). Filterable by status.
 */
const listReports = async ({ status, page, limit }) => {
  const filter = {};
  if (status) filter.status = status;

  const query = Report.find(filter)
    .populate('reporterId', 'name email')
    .populate('resolvedBy', 'name')
    .sort({ createdAt: -1 });

  const { query: paginatedQuery, page: p, limit: l } = paginate(
    query, page, limit, config.maxPageSize
  );
  const [reports, total] = await Promise.all([
    paginatedQuery,
    Report.countDocuments(filter),
  ]);

  // Manually populate targetId with content details
  const populated = await Promise.all(
    reports.map(async (r) => {
      const obj = r.toObject();
      try {
        if (r.targetType === 'post') {
          obj.targetId = await Post.findById(r.targetId)
            .populate('authorId', 'name email role')
            .select('title content authorId status')
            .lean();
        } else if (r.targetType === 'answer') {
          obj.targetId = await Answer.findById(r.targetId)
            .populate('authorId', 'name email role')
            .select('content authorId status postId')
            .lean();
        }
      } catch {
        obj.targetId = null;
      }
      return obj;
    })
  );

  return { reports: populated, page: p, limit: l, total };
};

/**
 * Get single report detail with target content.
 */
const getReportById = async (reportId) => {
  const report = await Report.findById(reportId)
    .populate('reporterId', 'name email')
    .populate('resolvedBy', 'name');

  if (!report) {
    throw new AppError('Report not found', 404, 'REPORT_NOT_FOUND');
  }

  // Fetch the target content
  let target = null;
  if (report.targetType === 'post') {
    target = await Post.findById(report.targetId)
      .populate('authorId', 'name email role')
      .select('title content authorId status');
  } else if (report.targetType === 'answer') {
    target = await Answer.findById(report.targetId)
      .populate('authorId', 'name email role')
      .select('content authorId status postId');
  }

  return { report, target };
};

/**
 * Resolve a report.
 */
const resolveReport = async (reportId, adminId, resolution) => {
  const report = await Report.findById(reportId);
  if (!report) {
    throw new AppError('Report not found', 404, 'REPORT_NOT_FOUND');
  }
  if (report.status !== 'open') {
    throw new AppError('Report already handled', 400, 'REPORT_CLOSED');
  }

  report.status = 'resolved';
  report.resolvedBy = adminId;
  report.resolvedAt = new Date();
  report.resolution = resolution || null;
  await report.save();
  return report;
};

/**
 * Dismiss a report.
 */
const dismissReport = async (reportId, adminId) => {
  const report = await Report.findById(reportId);
  if (!report) {
    throw new AppError('Report not found', 404, 'REPORT_NOT_FOUND');
  }
  if (report.status !== 'open') {
    throw new AppError('Report already handled', 400, 'REPORT_CLOSED');
  }

  report.status = 'dismissed';
  report.resolvedBy = adminId;
  report.resolvedAt = new Date();
  await report.save();
  return report;
};

module.exports = { createReport, listReports, getReportById, resolveReport, dismissReport };
