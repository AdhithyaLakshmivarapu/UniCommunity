const postService = require('../services/postService');

const create = async (req, res, next) => {
  try {
    const post = await postService.createPost({
      ...req.body,
      authorId: req.user.id,
    });
    res.status(201).json({ success: true, data: { post } });
  } catch (err) {
    next(err);
  }
};

const edit = async (req, res, next) => {
  try {
    const post = await postService.editPost(
      req.params.id,
      req.body,
      req.user.id,
      req.user.role
    );
    res.json({ success: true, data: { post } });
  } catch (err) {
    next(err);
  }
};

const softDelete = async (req, res, next) => {
  try {
    const post = await postService.softDeletePost(
      req.params.id,
      req.user.id,
      req.user.role
    );
    res.json({ success: true, data: { post } });
  } catch (err) {
    next(err);
  }
};

const restore = async (req, res, next) => {
  try {
    const post = await postService.restorePost(req.params.id);
    res.json({ success: true, data: { post } });
  } catch (err) {
    next(err);
  }
};

const list = async (req, res, next) => {
  try {
    const result = await postService.listPosts(req.query);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const result = await postService.getPostById(req.params.id);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

module.exports = { create, edit, softDelete, restore, list, getById };
