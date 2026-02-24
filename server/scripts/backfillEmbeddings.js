/**
 * Backfill embeddings for all posts that don't have them.
 * Run: node scripts/backfillEmbeddings.js
 */
const mongoose = require('mongoose');
const config = require('../config');

async function run() {
  await mongoose.connect(config.mongoUri);
  const { Post } = require('../models');
  const aiService = require('../services/aiService');

  const posts = await Post.find({
    status: 'active',
    $or: [{ embedding: null }, { embedding: { $size: 0 } }],
  }).select('_id title');

  console.log(`Found ${posts.length} posts without embeddings. Generating...`);

  let success = 0;
  let failed = 0;

  for (const post of posts) {
    process.stdout.write(`  [${success + failed + 1}/${posts.length}] "${post.title.slice(0, 40)}..." `);
    try {
      await aiService.embedPost(post._id);
      // Verify it was saved
      const updated = await Post.findById(post._id).select('+embedding');
      if (updated.embedding && updated.embedding.length > 0) {
        console.log(`OK (${updated.embedding.length}-dim)`);
        success++;
      } else {
        console.log('FAILED (no embedding returned)');
        failed++;
      }
    } catch (err) {
      console.log(`ERROR: ${err.message}`);
      failed++;
    }
    // Small delay to avoid rate limits
    await new Promise((r) => setTimeout(r, 500));
  }

  console.log(`\nDone! ${success} succeeded, ${failed} failed.`);
  await mongoose.disconnect();
}

run().catch((e) => {
  console.error('Script failed:', e);
  process.exit(1);
});
