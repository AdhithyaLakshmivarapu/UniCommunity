const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const mongoSanitize = require('express-mongo-sanitize');
const config = require('./config');
const mountRoutes = require('./routes');
const errorHandler = require('./middleware/errorHandler');
const { sanitizeBody } = require('./middleware/sanitize');
const { seedForums, seedAdmin } = require('./seeds/forumSeed');

const app = express();

// Security headers
app.use(helmet());

// CORS – restrict to known origins in production
const corsOptions = {
  origin: config.nodeEnv === 'production'
    ? (config.corsOrigin || 'http://localhost:5173')
    : true, // allow all in dev
  credentials: true,
};
app.use(cors(corsOptions));

// Body parsing with size limit
app.use(express.json({ limit: '1mb' }));

// Prevent NoSQL injection
app.use(mongoSanitize());

// Sanitize all string inputs (strip HTML/script tags)
app.use(sanitizeBody);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ success: true, data: { status: 'ok', timestamp: new Date() } });
});

// Mount all routes
mountRoutes(app);

// 404 handler
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found',
    errorCode: 'NOT_FOUND',
  });
});

// Centralized error handler
app.use(errorHandler);

// Database connection + server start
const start = async () => {
  try {
    await mongoose.connect(config.mongoUri);
    console.log('MongoDB connected');

    // Seed defaults on first run
    await seedForums();
    await seedAdmin();

    app.listen(config.port, () => {
      console.log(`Server running on port ${config.port}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
};

start();

module.exports = app;
