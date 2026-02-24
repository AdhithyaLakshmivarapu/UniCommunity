const mongoose = require('mongoose');
const config = require('../config');

async function check() {
  await mongoose.connect(config.mongoUri);
  const { Post } = require('../models');
  const total = await Post.countDocuments({ status: 'active' });
  const withEmb = await Post.countDocuments({ status: 'active', embedding: { $ne: null } });
  console.log('Total active posts:', total);
  console.log('Posts with embeddings:', withEmb);
  await mongoose.disconnect();
}
check();
