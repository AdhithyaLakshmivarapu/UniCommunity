const router = require('express').Router();
const aiController = require('../controllers/aiController');
const authenticate = require('../middleware/authenticate');
const validateObjectId = require('../middleware/validateObjectId');
const rateLimit = require('express-rate-limit');
const config = require('../config');

const aiLimiter = rateLimit({
  windowMs: config.aiRateLimit.windowMs,
  max: config.aiRateLimit.max,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many AI requests. Try again later.',
    errorCode: 'RATE_LIMIT_AI',
  },
});

// All AI endpoints require authentication + rate limiting
router.post(
  '/similar',
  authenticate,
  aiLimiter,
  aiController.findSimilar
);

router.post(
  '/summarize/:postId',
  authenticate,
  aiLimiter,
  validateObjectId('postId'),
  aiController.summarize
);

router.get(
  '/search',
  authenticate,
  aiLimiter,
  aiController.semanticSearch
);

module.exports = router;
