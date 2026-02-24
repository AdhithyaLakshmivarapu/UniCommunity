const mongoose = require('mongoose');
const config = require('../config');

const postSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: config.titleMinLength,
      maxlength: config.titleMaxLength,
    },
    content: {
      type: String,
      required: [true, 'Content is required'],
      trim: true,
      minlength: config.contentMinLength,
      maxlength: config.contentMaxLength,
    },
    forumId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Forum',
      required: [true, 'Forum reference is required'],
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
    answerCount: {
      type: Number,
      default: 0,
    },

    // Phase 2 – AI fields (all optional, no impact on existing documents)
    embedding: {
      type: [Number],
      default: null,
      select: false, // excluded from queries by default for performance
    },
    aiSummary: {
      type: String,
      default: null,
    },
    aiSummaryGeneratedAt: {
      type: Date,
      default: null,
    },
    aiSummaryLocked: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Phase 1 indexes (unchanged)
postSchema.index({ forumId: 1, status: 1, createdAt: -1 });
postSchema.index({ authorId: 1 });
postSchema.index({ status: 1, createdAt: -1 });

// Phase 2 index – sparse so null embeddings are excluded
postSchema.index({ forumId: 1, 'embedding': 1 }, { sparse: true });

module.exports = mongoose.model('Post', postSchema);
