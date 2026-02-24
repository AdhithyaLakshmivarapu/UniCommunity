const forumService = require('../services/forumService');

const create = async (req, res, next) => {
  try {
    const forum = await forumService.createForum(req.body);
    res.status(201).json({ success: true, data: { forum } });
  } catch (err) {
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const forum = await forumService.updateForum(req.params.id, req.body);
    res.json({ success: true, data: { forum } });
  } catch (err) {
    next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    const forum = await forumService.deleteForum(req.params.id);
    res.json({ success: true, data: { forum } });
  } catch (err) {
    next(err);
  }
};

const list = async (req, res, next) => {
  try {
    const result = await forumService.listForums(req.query);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const forum = await forumService.getForumById(req.params.id);
    res.json({ success: true, data: { forum } });
  } catch (err) {
    next(err);
  }
};

module.exports = { create, update, remove, list, getById };
