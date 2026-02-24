const profileService = require('../services/profileService');

const getStats = async (req, res, next) => {
  try {
    const result = await profileService.getProfileStats(req.params.userId);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

const getPosts = async (req, res, next) => {
  try {
    const result = await profileService.getUserPosts(req.params.userId, req.query);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

const getAnswers = async (req, res, next) => {
  try {
    const result = await profileService.getUserAnswers(req.params.userId, req.query);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

module.exports = { getStats, getPosts, getAnswers };
