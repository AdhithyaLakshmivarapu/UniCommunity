const { Post, Forum, Answer } = require('../models');
const AppError = require('../utils/AppError');
const { paginate } = require('../utils/paginate');
const config = require('../config');

// Phase 2 – lazy-loaded to avoid circular deps if any
let aiService = null;
const getAiService = () => {
  if (!aiService) aiService = require('./aiService');
  return aiService;
};

/**
 * Create a post.
 */
const createPost = async ({ title, content, forumId, authorId }) => {
  // Referential integrity: forum must exist and be active
  const forum = await Forum.findById(forumId);
  if (!forum) {
    throw new AppError('Forum not found', 404, 'FORUM_NOT_FOUND');
  }
  if (!forum.isActive) {
    throw new AppError('Forum is inactive', 400, 'FORUM_INACTIVE');
  }

  const post = await Post.create({ title, content, forumId, authorId });

  // Phase 2 – fire-and-forget embedding generation (non-blocking)
  getAiService().embedPost(post._id).catch((err) => {
    console.error('[AI] Background embedding failed:', err.message);
  });

  return post;
};

/**
 * Edit a post (owner only, within edit window, not soft-deleted).
 */
const editPost = async (postId, updates, userId, userRole) => {
  const post = await Post.findById(postId);
  if (!post) {
    throw new AppError('Post not found', 404, 'POST_NOT_FOUND');
  }
  if (post.status === config.contentStatus.SOFT_DELETED) {
    throw new AppError('Cannot edit a deleted post', 400, 'POST_DELETED');
  }
  if (post.authorId.toString() !== userId) {
    throw new AppError('Only the author can edit this post', 403, 'NOT_AUTHOR');
  }

  // Edit window check
  const minutesSinceCreation =
    (Date.now() - post.createdAt.getTime()) / 60000;
  if (minutesSinceCreation > config.editWindowMinutes) {
    throw new AppError('Edit window has expired', 400, 'EDIT_WINDOW_EXPIRED');
  }

  if (updates.title !== undefined) post.title = updates.title;
  if (updates.content !== undefined) post.content = updates.content;
  await post.save();
  return post;
};

/**
 * Soft-delete a post.
 */
const softDeletePost = async (postId, userId, userRole) => {
  const post = await Post.findById(postId);
  if (!post) {
    throw new AppError('Post not found', 404, 'POST_NOT_FOUND');
  }

  // Only author or admin can soft-delete
  if (post.authorId.toString() !== userId && userRole !== config.roles.ADMIN) {
    throw new AppError('Not authorized to delete this post', 403, 'NOT_AUTHOR');
  }

  post.status = config.contentStatus.SOFT_DELETED;
  await post.save();
  return post;
};

/**
 * Restore a soft-deleted post (admin only).
 */
const restorePost = async (postId) => {
  const post = await Post.findById(postId);
  if (!post) {
    throw new AppError('Post not found', 404, 'POST_NOT_FOUND');
  }
  post.status = config.contentStatus.ACTIVE;
  await post.save();
  return post;
};

/**
 * List posts in a forum (paginated, active only).
 */
const listPosts = async ({ forumId, page, limit }) => {
  const filter = { status: config.contentStatus.ACTIVE };
  if (forumId) filter.forumId = forumId;

  const query = Post.find(filter)
    .populate('authorId', 'name role')
    .populate('forumId', 'name')
    .sort({ createdAt: -1 });

  const { query: paginatedQuery, page: p, limit: l } = paginate(
    query,
    page,
    limit,
    config.maxPageSize
  );
  const [posts, total] = await Promise.all([
    paginatedQuery,
    Post.countDocuments(filter),
  ]);
  return { posts, page: p, limit: l, total };
};

/**
 * Get a single post with its answers, verified answer, and community pick.
 * Answers include parentId for threaded display.
 */
const getPostById = async (postId) => {
  const post = await Post.findById(postId)
    .populate('authorId', 'name role')
    .populate('forumId', 'name');

  if (!post) {
    throw new AppError('Post not found', 404, 'POST_NOT_FOUND');
  }

  // Fetch active answers ordered by upvoteCount desc, createdAt asc (for tie-break)
  const answers = await Answer.find({
    postId,
    status: config.contentStatus.ACTIVE,
  })
    .populate('authorId', 'name role')
    .populate('verifiedBy', 'name')
    .sort({ upvoteCount: -1, createdAt: 1 });

  // Community Pick: highest upvoted active top-level answer; earliest wins ties
  const topLevel = answers.filter((a) => !a.parentId);
  const communityPickId =
    topLevel.length > 0 && topLevel[0].upvoteCount > 0
      ? topLevel[0]._id.toString()
      : null;

  // Verified answer (if any)
  const verifiedAnswer = answers.find((a) => a.isVerified) || null;

  return { post, answers, communityPickId, verifiedAnswer };
};

module.exports = {
  createPost,
  editPost,
  softDeletePost,
  restorePost,
  listPosts,
  getPostById,
};
