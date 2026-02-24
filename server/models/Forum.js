const mongoose = require('mongoose');
const config = require('../config');

const forumSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Forum name is required'],
      unique: true,
      trim: true,
      minlength: 2,
      maxlength: config.nameMaxLength,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: config.descriptionMaxLength,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// Indexes
forumSchema.index({ name: 1 }, { unique: true });
forumSchema.index({ isActive: 1 });

module.exports = mongoose.model('Forum', forumSchema);
