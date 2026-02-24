const rateLimit = require('express-rate-limit');
const config = require('../config');

const loginLimiter = rateLimit({
  windowMs: config.loginRateLimit.windowMs,
  max: config.loginRateLimit.max,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many login attempts. Try again later.',
    errorCode: 'RATE_LIMIT_LOGIN',
  },
});

const postLimiter = rateLimit({
  windowMs: config.postRateLimit.windowMs,
  max: config.postRateLimit.max,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many post creations. Try again later.',
    errorCode: 'RATE_LIMIT_POST',
  },
});

const voteLimiter = rateLimit({
  windowMs: config.voteRateLimit.windowMs,
  max: config.voteRateLimit.max,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many vote operations. Try again later.',
    errorCode: 'RATE_LIMIT_VOTE',
  },
});

// Phase 3 – Report rate limiter
const reportLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many report submissions. Try again later.',
    errorCode: 'RATE_LIMIT_REPORT',
  },
});

module.exports = { loginLimiter, postLimiter, voteLimiter, reportLimiter };
