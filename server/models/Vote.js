const mongoose = require('mongoose');

const voteSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    answerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Answer',
      required: true,
    },
  },
  { timestamps: true }
);

// Compound unique index – one vote per user per answer
voteSchema.index({ userId: 1, answerId: 1 }, { unique: true });
voteSchema.index({ answerId: 1 });

module.exports = mongoose.model('Vote', voteSchema);
