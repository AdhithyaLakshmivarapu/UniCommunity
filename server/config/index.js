require('dotenv').config();

const config = {
  port: parseInt(process.env.PORT, 10) || 5000,
  mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/uni-community',
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiry: process.env.JWT_EXPIRY || '7d',
  editWindowMinutes: parseInt(process.env.EDIT_WINDOW_MINUTES, 10) || 30,
  nodeEnv: process.env.NODE_ENV || 'development',
  corsOrigin: process.env.CORS_ORIGIN || '',

  // Input validation limits
  titleMaxLength: 200,
  titleMinLength: 5,
  contentMaxLength: 10000,
  contentMinLength: 10,
  nameMaxLength: 100,
  nameMinLength: 2,
  passwordMinLength: 8,
  descriptionMaxLength: 500,

  // Rate limiting
  loginRateLimit: { windowMs: 15 * 60 * 1000, max: 15 },
  postRateLimit: { windowMs: 15 * 60 * 1000, max: 20 },
  voteRateLimit: { windowMs: 1 * 60 * 1000, max: 30 },

  // Pagination
  defaultPageSize: 20,
  maxPageSize: 50,

  // Roles
  roles: {
    STUDENT: 'student',
    FACULTY: 'faculty',
    ADMIN: 'admin',
  },

  // Statuses
  userStatus: {
    ACTIVE: 'active',
    PENDING: 'pending',
    SUSPENDED: 'suspended',
    BANNED: 'banned',
  },

  // Default admin credentials (seeded on first run)
  defaultAdminEmail: process.env.DEFAULT_ADMIN_EMAIL || 'admin@uni.edu',
  defaultAdminPassword: process.env.DEFAULT_ADMIN_PASSWORD || 'Admin@1234',

  contentStatus: {
    ACTIVE: 'active',
    SOFT_DELETED: 'soft_deleted',
  },

  // Phase 2 – AI Configuration
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  geminiModel: 'gemini-2.5-flash',
  geminiEmbeddingModel: 'gemini-embedding-001',
  embeddingDimension: 3072,
  aiRequestTimeoutMs: 15000,
  similarityThreshold: parseFloat(process.env.SIMILARITY_THRESHOLD) || 0.75,
  similarityMaxPosts: parseInt(process.env.SIMILARITY_MAX_POSTS, 10) || 200,
  similarityTopK: 3,
  summaryMinAnswers: parseInt(process.env.SUMMARY_MIN_ANSWERS, 10) || 2,
  summaryMaxInputChars: 8000,
  aiRateLimit: { windowMs: 1 * 60 * 1000, max: 20 },
};

if (!config.jwtSecret) {
  console.error('FATAL: JWT_SECRET environment variable is not set.');
  process.exit(1);
}

module.exports = config;
