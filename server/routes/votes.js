const router = require('express').Router();
const voteController = require('../controllers/voteController');
const authenticate = require('../middleware/authenticate');
const { authorize } = require('../middleware/authorize');
const validateObjectId = require('../middleware/validateObjectId');
const { voteLimiter } = require('../middleware/rateLimiter');

// All vote operations require authentication
router.post(
  '/:answerId',
  authenticate,
  authorize('vote:cast'),
  validateObjectId('answerId'),
  voteLimiter,
  voteController.cast
);
router.delete(
  '/:answerId',
  authenticate,
  authorize('vote:remove'),
  validateObjectId('answerId'),
  voteController.remove
);
router.get(
  '/:answerId/check',
  authenticate,
  validateObjectId('answerId'),
  voteController.check
);

module.exports = router;
