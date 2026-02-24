const { Forum, User } = require('../models');
const config = require('../config');

/**
 * The 3 distinct institutional forums.
 * These are auto-seeded on server start if no forums exist.
 */
const DEFAULT_FORUMS = [
  {
    name: 'Academic Q&A',
    description:
      'Ask and answer academic questions related to coursework, assignments, exams, and learning materials. Get help from peers and faculty.',
  },
  {
    name: 'Campus Life',
    description:
      'Discuss campus events, student organizations, housing, facilities, and general university life. Connect with the community.',
  },
  {
    name: 'Career & Industry',
    description:
      'Share internship opportunities, job postings, industry insights, career advice, and professional development resources.',
  },
];

/**
 * Seeds the 3 default forums if the forums collection is empty.
 * Safe to call on every server start — it's a no-op when forums already exist.
 */
const seedForums = async () => {
  try {
    const count = await Forum.countDocuments();
    if (count > 0) {
      return; // Forums already exist, skip seeding
    }

    await Forum.insertMany(DEFAULT_FORUMS);
    console.log(`[Seed] Created ${DEFAULT_FORUMS.length} default forums: ${DEFAULT_FORUMS.map(f => f.name).join(', ')}`);
  } catch (err) {
    // Non-fatal — log and continue (e.g. duplicate key if partially seeded)
    console.error('[Seed] Forum seeding error:', err.message);
  }
};

/**
 * Seeds a default admin account if no admin exists in the database.
 * Safe to call on every server start — no-op when an admin already exists.
 */
const seedAdmin = async () => {
  try {
    const adminExists = await User.findOne({ role: config.roles.ADMIN });
    if (adminExists) {
      return; // Admin already exists
    }

    await User.create({
      name: 'System Admin',
      email: config.defaultAdminEmail,
      passwordHash: config.defaultAdminPassword, // pre-save hook hashes this
      role: config.roles.ADMIN,
      status: config.userStatus.ACTIVE,
    });
    console.log(`[Seed] Default admin created: ${config.defaultAdminEmail}`);
  } catch (err) {
    console.error('[Seed] Admin seeding error:', err.message);
  }
};

module.exports = { seedForums, seedAdmin, DEFAULT_FORUMS };
