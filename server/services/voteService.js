const mongoose = require('mongoose');
const { Vote, Answer } = require('../models');
const AppError = require('../utils/AppError');
const config = require('../config');

/**
 * Cast a vote (upvote) on an answer.
 * Uses transaction: insert vote + increment upvoteCount atomically.
 */
const castVote = async (answerId, userId) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const answer = await Answer.findById(answerId).session(session);
    if (!answer) {
      throw new AppError('Answer not found', 404, 'ANSWER_NOT_FOUND');
    }
    if (answer.status === config.contentStatus.SOFT_DELETED) {
      throw new AppError('Cannot vote on a deleted answer', 400, 'ANSWER_DELETED');
    }
    if (answer.authorId.toString() === userId) {
      throw new AppError('Cannot vote on own answer', 400, 'SELF_VOTE');
    }

    // Check for duplicate (compound unique index also prevents this)
    const existing = await Vote.findOne({ userId, answerId }).session(session);
    if (existing) {
      throw new AppError('Already voted on this answer', 409, 'DUPLICATE_VOTE');
    }

    await Vote.create([{ userId, answerId }], { session });
    await Answer.findByIdAndUpdate(
      answerId,
      { $inc: { upvoteCount: 1 } },
      { session }
    );

    await session.commitTransaction();
    session.endSession();
    return { voted: true };
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    throw err;
  }
};

/**
 * Remove a vote from an answer.
 * Uses transaction: delete vote + decrement upvoteCount atomically.
 */
const removeVote = async (answerId, userId) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const vote = await Vote.findOneAndDelete({ userId, answerId }).session(
      session
    );
    if (!vote) {
      throw new AppError('Vote not found', 404, 'VOTE_NOT_FOUND');
    }

    await Answer.findByIdAndUpdate(
      answerId,
      { $inc: { upvoteCount: -1 } },
      { session }
    );

    await session.commitTransaction();
    session.endSession();
    return { voted: false };
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    throw err;
  }
};

/**
 * Check if user has voted on an answer.
 */
const hasVoted = async (answerId, userId) => {
  const vote = await Vote.findOne({ userId, answerId });
  return !!vote;
};

module.exports = { castVote, removeVote, hasVoted };
