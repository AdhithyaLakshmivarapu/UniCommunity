const reportService = require('../services/reportService');
const adminLogService = require('../services/adminLogService');

const create = async (req, res, next) => {
  try {
    const report = await reportService.createReport({
      ...req.body,
      reporterId: req.user.id,
    });
    res.status(201).json({ success: true, data: { report } });
  } catch (err) {
    next(err);
  }
};

const list = async (req, res, next) => {
  try {
    const result = await reportService.listReports(req.query);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const result = await reportService.getReportById(req.params.id);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

const resolve = async (req, res, next) => {
  try {
    const report = await reportService.resolveReport(
      req.params.id,
      req.user.id,
      req.body.resolution
    );
    // Log admin action
    adminLogService.log({
      adminId: req.user.id,
      action: 'report:resolve',
      targetType: 'report',
      targetId: report._id,
      details: req.body.resolution || null,
    }).catch(() => {});
    res.json({ success: true, data: { report } });
  } catch (err) {
    next(err);
  }
};

const dismiss = async (req, res, next) => {
  try {
    const report = await reportService.dismissReport(req.params.id, req.user.id);
    // Log admin action
    adminLogService.log({
      adminId: req.user.id,
      action: 'report:dismiss',
      targetType: 'report',
      targetId: report._id,
    }).catch(() => {});
    res.json({ success: true, data: { report } });
  } catch (err) {
    next(err);
  }
};

module.exports = { create, list, getById, resolve, dismiss };
