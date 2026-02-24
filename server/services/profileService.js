const { User, Post, Answer, Archive } = require('../models');
const AppError = require('../utils/AppError');
const config = require('../config');

/**
 * Get profile stats for a user via aggregation.
 */
const getProfileStats = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found', 404, 'USER_NOT_FOUND');
  }

  const [postsCount, answersCount, verifiedCount, communityPickIds] = await Promise.all([
    Post.countDocuments({ authorId: userId, status: config.contentStatus.ACTIVE }),
    Answer.countDocuments({ authorId: userId, status: config.contentStatus.ACTIVE }),
    Answer.countDocuments({ authorId: userId, isVerified: true, status: config.contentStatus.ACTIVE }),
    // Community pick: the answer with the highest upvoteCount on each post
    Answer.aggregate([
      { $match: { authorId: user._id, status: config.contentStatus.ACTIVE, upvoteCount: { $gt: 0 } } },
      {
        $group: {
          _id: '$postId',
          topAnswerId: { $first: '$$ROOT._id' },
          maxUpvotes: { $max: '$upvoteCount' },
        },
      },
    ]),
  ]);

  // For community pick, we need to check if this user's answer is actually the top answer on that post
  let communityPickCount = 0;
  for (const item of communityPickIds) {
    const topAnswer = await Answer.findOne({
      postId: item._id,
      status: config.contentStatus.ACTIVE,
    }).sort({ upvoteCount: -1, createdAt: 1 }).select('_id authorId');
    if (topAnswer && topAnswer.authorId.toString() === userId) {
      communityPickCount++;
    }
  }

  const archivedCount = await Archive.countDocuments({
    createdBy: userId,
  });

  return {
    user,
    stats: {
      postsCount,
      answersCount,
      verifiedCount,
      communityPickCount,
      archivedCount,
    },
  };
};

/**
 * Get user's posts (paginated).
 */
const getUserPosts = async (userId, { page, limit }) => {
  const { paginate } = require('../utils/paginate');
  const filter = { authorId: userId, status: config.contentStatus.ACTIVE };
  const query = Post.find(filter)
    .populate('forumId', 'name')
    .sort({ createdAt: -1 });
  const { query: paginatedQuery, page: p, limit: l } = paginate(query, page, limit, config.maxPageSize);
  const [posts, total] = await Promise.all([paginatedQuery, Post.countDocuments(filter)]);
  return { posts, page: p, limit: l, total };
};

/**
 * Get user's answers (paginated).
 */
const getUserAnswers = async (userId, { page, limit }) => {
  const { paginate } = require('../utils/paginate');
  const filter = { authorId: userId, status: config.contentStatus.ACTIVE };
  const query = Answer.find(filter)
    .populate({ path: 'postId', select: 'title' })
    .sort({ createdAt: -1 });
  const { query: paginatedQuery, page: p, limit: l } = paginate(query, page, limit, config.maxPageSize);
  const [answers, total] = await Promise.all([paginatedQuery, Answer.countDocuments(filter)]);
  return { answers, page: p, limit: l, total };
};

module.exports = { getProfileStats, getUserPosts, getUserAnswers };
