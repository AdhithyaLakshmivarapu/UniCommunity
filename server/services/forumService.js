const { Forum } = require('../models');
const AppError = require('../utils/AppError');
const { paginate } = require('../utils/paginate');
const config = require('../config');

/**
 * Create forum (admin only – enforced at middleware layer).
 */
const createForum = async ({ name, description }) => {
  if (!name || !description) {
    throw new AppError('Name and description are required', 400, 'MISSING_FIELDS');
  }
  const forum = await Forum.create({ name, description });
  return forum;
};

/**
 * Update forum.
 */
const updateForum = async (forumId, updates) => {
  const allowed = {};
  if (updates.name !== undefined) allowed.name = updates.name;
  if (updates.description !== undefined) allowed.description = updates.description;
  if (updates.isActive !== undefined) allowed.isActive = updates.isActive;

  const forum = await Forum.findByIdAndUpdate(forumId, allowed, {
    new: true,
    runValidators: true,
  });
  if (!forum) {
    throw new AppError('Forum not found', 404, 'FORUM_NOT_FOUND');
  }
  return forum;
};

/**
 * Soft-delete forum (set isActive = false).
 */
const deleteForum = async (forumId) => {
  const forum = await Forum.findByIdAndUpdate(
    forumId,
    { isActive: false },
    { new: true }
  );
  if (!forum) {
    throw new AppError('Forum not found', 404, 'FORUM_NOT_FOUND');
  }
  return forum;
};

/**
 * List active forums with pagination.
 */
const listForums = async ({ page, limit }) => {
  const query = Forum.find({ isActive: true }).sort({ name: 1 });
  const { query: paginatedQuery, page: p, limit: l } = paginate(
    query,
    page,
    limit,
    config.maxPageSize
  );
  const [forums, total] = await Promise.all([
    paginatedQuery,
    Forum.countDocuments({ isActive: true }),
  ]);
  return { forums, page: p, limit: l, total };
};

/**
 * Get single forum by ID.
 */
const getForumById = async (forumId) => {
  const forum = await Forum.findById(forumId);
  if (!forum) {
    throw new AppError('Forum not found', 404, 'FORUM_NOT_FOUND');
  }
  return forum;
};

module.exports = {
  createForum,
  updateForum,
  deleteForum,
  listForums,
  getForumById,
};
