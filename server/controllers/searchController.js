const searchService = require('../services/searchService');

const search = async (req, res, next) => {
  try {
    const result = await searchService.searchPosts(req.query);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

module.exports = { search };
