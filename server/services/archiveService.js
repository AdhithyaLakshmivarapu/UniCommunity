const { Archive } = require('../models');
const AppError = require('../utils/AppError');
const { paginate } = require('../utils/paginate');
const config = require('../config');

/**
 * List archive entries with pagination and optional category filter.
 */
const listArchive = async ({ category, page, limit }) => {
  const filter = {};
  if (category) filter.category = category;

  const query = Archive.find(filter)
    .populate({
      path: 'postId',
      select: 'title forumId',
      populate: { path: 'forumId', select: 'name' },
    })
    .populate('answerId', 'content upvoteCount authorId')
    .populate('createdBy', 'name')
    .sort({ createdAt: -1 });

  const { query: paginatedQuery, page: p, limit: l } = paginate(
    query,
    page,
    limit,
    config.maxPageSize
  );
  const [archives, total] = await Promise.all([
    paginatedQuery,
    Archive.countDocuments(filter),
  ]);
  return { archives, page: p, limit: l, total };
};

/**
 * Get a single archive entry.
 */
const getArchiveById = async (archiveId) => {
  const archive = await Archive.findById(archiveId)
    .populate({
      path: 'postId',
      select: 'title content forumId',
      populate: { path: 'forumId', select: 'name' },
    })
    .populate({
      path: 'answerId',
      select: 'content upvoteCount authorId isVerified',
      populate: { path: 'authorId', select: 'name' },
    })
    .populate('createdBy', 'name');

  if (!archive) {
    throw new AppError('Archive entry not found', 404, 'ARCHIVE_NOT_FOUND');
  }
  return archive;
};

module.exports = { listArchive, getArchiveById };
