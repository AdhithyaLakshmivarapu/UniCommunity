const aiService = require('../services/aiService');

const findSimilar = async (req, res, next) => {
  try {
    const { title, content, forumId } = req.body;
    const results = await aiService.findSimilarPosts({ title, content, forumId });
    res.json({ success: true, data: { similar: results } });
  } catch (err) {
    next(err);
  }
};

const summarize = async (req, res, next) => {
  try {
    const result = await aiService.summarizePost(req.params.postId);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

const semanticSearch = async (req, res, next) => {
  try {
    const { q, forumId, limit } = req.query;
    const results = await aiService.semanticSearch(q, {
      forumId,
      limit: parseInt(limit, 10) || 10,
    });
    res.json({ success: true, data: { posts: results, total: results.length } });
  } catch (err) {
    next(err);
  }
};

module.exports = { findSimilar, summarize, semanticSearch };
