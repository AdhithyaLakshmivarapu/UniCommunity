const archiveService = require('../services/archiveService');

const list = async (req, res, next) => {
  try {
    const result = await archiveService.listArchive(req.query);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const archive = await archiveService.getArchiveById(req.params.id);
    res.json({ success: true, data: { archive } });
  } catch (err) {
    next(err);
  }
};

module.exports = { list, getById };
