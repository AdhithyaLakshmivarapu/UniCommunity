const authRoutes = require('./auth');
const forumRoutes = require('./forums');
const postRoutes = require('./posts');
const answerRoutes = require('./answers');
const voteRoutes = require('./votes');
const archiveRoutes = require('./archive');
const aiRoutes = require('./ai');
const notificationRoutes = require('./notifications');
const reportRoutes = require('./reports');
const adminRoutes = require('./admin');
const profileRoutes = require('./profiles');
const searchRoutes = require('./search');

const mountRoutes = (app) => {
  app.use('/api/auth', authRoutes);
  app.use('/api/forums', forumRoutes);
  app.use('/api/posts', postRoutes);
  app.use('/api/answers', answerRoutes);
  app.use('/api/votes', voteRoutes);
  app.use('/api/archive', archiveRoutes);
  app.use('/api/ai', aiRoutes);
  // Phase 3 routes
  app.use('/api/notifications', notificationRoutes);
  app.use('/api/reports', reportRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/profiles', profileRoutes);
  app.use('/api/search', searchRoutes);
};

module.exports = mountRoutes;
