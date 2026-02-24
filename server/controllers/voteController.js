const voteService = require('../services/voteService');

const cast = async (req, res, next) => {
  try {
    const result = await voteService.castVote(req.params.answerId, req.user.id);
    res.status(201).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    const result = await voteService.removeVote(req.params.answerId, req.user.id);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

const check = async (req, res, next) => {
  try {
    const voted = await voteService.hasVoted(req.params.answerId, req.user.id);
    res.json({ success: true, data: { voted } });
  } catch (err) {
    next(err);
  }
};

module.exports = { cast, remove, check };
