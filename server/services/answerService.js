const { Answer, Post, Archive } = require('../models');
const AppError = require('../utils/AppError');
const config = require('../config');

// Phase 3 – lazy-loaded to avoid circular deps
let notificationService = null;
const getNotificationService = () => {
  if (!notificationService) notificationService = require('./notificationService');
  return notificationService;
};

/**
 * Create an answer.
 */
const createAnswer = async ({ postId, content, authorId, parentId }) => {
  const post = await Post.findById(postId);
  if (!post) {
    throw new AppError('Post not found', 404, 'POST_NOT_FOUND');
  }
  if (post.status !== config.contentStatus.ACTIVE) {
    throw new AppError('Cannot answer a deleted post', 400, 'POST_DELETED');
  }

  // If replying to another answer, validate parent exists and belongs to same post
  if (parentId) {
    const parent = await Answer.findById(parentId);
    if (!parent) {
      throw new AppError('Parent answer not found', 404, 'PARENT_NOT_FOUND');
    }
    if (parent.postId.toString() !== postId) {
      throw new AppError('Parent answer does not belong to this post', 400, 'PARENT_MISMATCH');
    }
    if (parent.status === config.contentStatus.SOFT_DELETED) {
      throw new AppError('Cannot reply to a deleted answer', 400, 'PARENT_DELETED');
    }
  }

  const answer = await Answer.create({
    postId,
    content,
    authorId,
    parentId: parentId || null,
  });

  // Increment post answer count
  await Post.findByIdAndUpdate(postId, { $inc: { answerCount: 1 } });

  // Phase 3 – notify post author (fire-and-forget)
  if (post.authorId.toString() !== authorId) {
    getNotificationService().create({
      userId: post.authorId,
      type: 'new_answer',
      message: 'Someone answered your post',
      referenceId: post._id,
      referenceType: 'post',
    }).catch(() => { });
  }

  return answer;
};

/**
 * Edit an answer.
 */
const editAnswer = async (answerId, updates, userId, userRole) => {
  const answer = await Answer.findById(answerId);
  if (!answer) {
    throw new AppError('Answer not found', 404, 'ANSWER_NOT_FOUND');
  }
  if (answer.status === config.contentStatus.SOFT_DELETED) {
    throw new AppError('Cannot edit a deleted answer', 400, 'ANSWER_DELETED');
  }
  if (answer.isVerified && userRole !== config.roles.ADMIN) {
    throw new AppError('Cannot edit a verified answer', 400, 'ANSWER_VERIFIED');
  }
  if (answer.authorId.toString() !== userId) {
    throw new AppError('Only the author can edit this answer', 403, 'NOT_AUTHOR');
  }

  // Edit window
  const minutesSinceCreation =
    (Date.now() - answer.createdAt.getTime()) / 60000;
  if (minutesSinceCreation > config.editWindowMinutes) {
    throw new AppError('Edit window has expired', 400, 'EDIT_WINDOW_EXPIRED');
  }

  if (updates.content !== undefined) answer.content = updates.content;
  await answer.save();
  return answer;
};

/**
 * Soft-delete an answer.
 */
const softDeleteAnswer = async (answerId, userId, userRole) => {
  const answer = await Answer.findById(answerId);
  if (!answer) {
    throw new AppError('Answer not found', 404, 'ANSWER_NOT_FOUND');
  }
  if (answer.authorId.toString() !== userId && userRole !== config.roles.ADMIN) {
    throw new AppError('Not authorized to delete this answer', 403, 'NOT_AUTHOR');
  }

  answer.status = config.contentStatus.SOFT_DELETED;
  await answer.save();

  // Decrement post answer count
  await Post.findByIdAndUpdate(answer.postId, { $inc: { answerCount: -1 } });

  return answer;
};

/**
 * Restore a soft-deleted answer (admin only).
 */
const restoreAnswer = async (answerId) => {
  const answer = await Answer.findById(answerId);
  if (!answer) {
    throw new AppError('Answer not found', 404, 'ANSWER_NOT_FOUND');
  }
  answer.status = config.contentStatus.ACTIVE;
  await answer.save();

  await Post.findByIdAndUpdate(answer.postId, { $inc: { answerCount: 1 } });

  return answer;
};

/**
 * Verify an answer (faculty/admin).
 * Creates archive entry. Uses unique index on answerId to prevent duplicates.
 */
const verifyAnswer = async (answerId, verifierId, category) => {
  const answer = await Answer.findById(answerId);
  if (!answer) {
    throw new AppError('Answer not found', 404, 'ANSWER_NOT_FOUND');
  }
  if (answer.status === config.contentStatus.SOFT_DELETED) {
    throw new AppError('Cannot verify a deleted answer', 400, 'ANSWER_DELETED');
  }
  if (answer.authorId.toString() === verifierId) {
    throw new AppError('Cannot verify own answer', 400, 'SELF_VERIFY');
  }

  // Idempotent: if already verified, return
  if (answer.isVerified) {
    return answer;
  }

  answer.isVerified = true;
  answer.verifiedBy = verifierId;
  answer.verifiedAt = new Date();
  await answer.save();

  // Create archive entry (unique index on answerId prevents duplicates)
  try {
    await Archive.create({
      postId: answer.postId,
      answerId: answer._id,
      category: category || 'general',
      createdBy: verifierId,
    });
  } catch (dupErr) {
    // Ignore duplicate key error – archive already exists
    if (dupErr.code !== 11000) throw dupErr;
  }

  // Phase 3 – notify answer author of verification (fire-and-forget)
  if (answer.authorId.toString() !== verifierId) {
    getNotificationService().create({
      userId: answer.authorId,
      type: 'answer_verified',
      message: 'Your answer has been verified by faculty',
      referenceId: answer.postId,
      referenceType: 'post',
    }).catch(() => { });
  }

  // Phase 3 – notify post author that their post was archived
  Post.findById(answer.postId).select('authorId').then((p) => {
    if (p && p.authorId.toString() !== verifierId) {
      getNotificationService().create({
        userId: p.authorId,
        type: 'post_archived',
        message: 'An answer on your post was verified and archived',
        referenceId: p._id,
        referenceType: 'post',
      }).catch(() => { });
    }
  }).catch(() => { });

  return answer;
};

/**
 * Unverify an answer.
 */
const unverifyAnswer = async (answerId) => {
  const answer = await Answer.findById(answerId);
  if (!answer) {
    throw new AppError('Answer not found', 404, 'ANSWER_NOT_FOUND');
  }

  answer.isVerified = false;
  answer.verifiedBy = null;
  answer.verifiedAt = null;
  await answer.save();

  // Note: Archive entry persists (immutable per PRD)
  return answer;
};

module.exports = {
  createAnswer,
  editAnswer,
  softDeleteAnswer,
  restoreAnswer,
  verifyAnswer,
  unverifyAnswer,
};
