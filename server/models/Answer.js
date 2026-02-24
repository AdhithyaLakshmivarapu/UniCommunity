const mongoose = require('mongoose');
const config = require('../config');

const answerSchema = new mongoose.Schema(
  {
    postId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Post',
      required: [true, 'Post reference is required'],
    },
    parentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Answer',
      default: null,
    },
    content: {
      type: String,
      required: [true, 'Content is required'],
      trim: true,
      minlength: config.contentMinLength,
      maxlength: config.contentMaxLength,
    },
    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: Object.values(config.contentStatus),
      default: config.contentStatus.ACTIVE,
    },
    upvoteCount: {
      type: Number,
      default: 0,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    verifiedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

// Indexes
answerSchema.index({ postId: 1, status: 1, upvoteCount: -1, createdAt: 1 });
answerSchema.index({ authorId: 1 });
answerSchema.index({ postId: 1, isVerified: 1 });
answerSchema.index({ parentId: 1 });

module.exports = mongoose.model('Answer', answerSchema);
