const mongoose = require('mongoose');

const archiveSchema = new mongoose.Schema(
  {
    postId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Post',
      required: true,
    },
    answerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Answer',
      required: true,
      unique: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

// Indexes
archiveSchema.index({ answerId: 1 }, { unique: true });
archiveSchema.index({ category: 1, createdAt: -1 });
archiveSchema.index({ postId: 1 });

module.exports = mongoose.model('Archive', archiveSchema);
