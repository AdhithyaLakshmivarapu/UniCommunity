const mongoose = require('mongoose');
const config = require('../config');

async function run() {
  await mongoose.connect(config.mongoUri);
  const result = await mongoose.connection.db.collection('posts').updateMany(
    { embedding: { $ne: null } },
    { $set: { embedding: null } }
  );
  console.log('Cleared old embeddings:', result.modifiedCount, 'posts updated');
  await mongoose.disconnect();
}

run().catch(e => { console.error(e); process.exit(1); });
