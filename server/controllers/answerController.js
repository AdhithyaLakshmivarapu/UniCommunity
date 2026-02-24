const answerService = require('../services/answerService');

const create = async (req, res, next) => {
  try {
    const answer = await answerService.createAnswer({
      ...req.body,
      authorId: req.user.id,
    });
    res.status(201).json({ success: true, data: { answer } });
  } catch (err) {
    next(err);
  }
};

const edit = async (req, res, next) => {
  try {
    const answer = await answerService.editAnswer(
      req.params.id,
      req.body,
      req.user.id,
      req.user.role
    );
    res.json({ success: true, data: { answer } });
  } catch (err) {
    next(err);
  }
};

const softDelete = async (req, res, next) => {
  try {
    const answer = await answerService.softDeleteAnswer(
      req.params.id,
      req.user.id,
      req.user.role
    );
    res.json({ success: true, data: { answer } });
  } catch (err) {
    next(err);
  }
};

const restore = async (req, res, next) => {
  try {
    const answer = await answerService.restoreAnswer(req.params.id);
    res.json({ success: true, data: { answer } });
  } catch (err) {
    next(err);
  }
};

const verify = async (req, res, next) => {
  try {
    const answer = await answerService.verifyAnswer(
      req.params.id,
      req.user.id,
      req.body.category
    );
    res.json({ success: true, data: { answer } });
  } catch (err) {
    next(err);
  }
};

const unverify = async (req, res, next) => {
  try {
    const answer = await answerService.unverifyAnswer(req.params.id);
    res.json({ success: true, data: { answer } });
  } catch (err) {
    next(err);
  }
};

module.exports = { create, edit, softDelete, restore, verify, unverify };
