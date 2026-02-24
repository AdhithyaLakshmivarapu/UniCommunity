const { Post } = require('../models');
const { paginate } = require('../utils/paginate');
const config = require('../config');

/**
 * Advanced search/filter for posts.
 */
const searchPosts = async ({
  q,
  forumId,
  verifiedOnly,
  unansweredOnly,
  hasAiSummary,
  sortBy,
  page,
  limit,
}) => {
  const filter = { status: config.contentStatus.ACTIVE };

  // Text search (title/content regex — simple approach, no text index needed)
  if (q && q.trim()) {
    const escaped = q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { title: { $regex: escaped, $options: 'i' } },
      { content: { $regex: escaped, $options: 'i' } },
    ];
  }

  if (forumId) filter.forumId = forumId;

  if (unansweredOnly === 'true' || unansweredOnly === true) {
    filter.answerCount = 0;
  }

  if (hasAiSummary === 'true' || hasAiSummary === true) {
    filter.aiSummary = { $ne: null };
  }

  // Build sort
  let sort = { createdAt: -1 }; // default: newest
  if (sortBy === 'oldest') sort = { createdAt: 1 };
  else if (sortBy === 'mostAnswered') sort = { answerCount: -1, createdAt: -1 };

  let query = Post.find(filter)
    .populate('authorId', 'name role')
    .populate('forumId', 'name')
    .sort(sort);

  const { query: paginatedQuery, page: p, limit: l } = paginate(
    query, page, limit, config.maxPageSize
  );

  const [posts, total] = await Promise.all([
    paginatedQuery,
    Post.countDocuments(filter),
  ]);

  // If verifiedOnly, filter in-app (we'd need to join answers, so do a post-filter)
  // Better: annotate which posts have verified answers
  if (verifiedOnly === 'true' || verifiedOnly === true) {
    const Answer = require('../models').Answer;
    const postIds = posts.map((p) => p._id);
    const verifiedPosts = await Answer.distinct('postId', {
      postId: { $in: postIds },
      isVerified: true,
      status: config.contentStatus.ACTIVE,
    });
    const verifiedSet = new Set(verifiedPosts.map((id) => id.toString()));
    const filtered = posts.filter((p) => verifiedSet.has(p._id.toString()));
    return { posts: filtered, page: p, limit: l, total: filtered.length };
  }

  return { posts, page: p, limit: l, total };
};

module.exports = { searchPosts };
