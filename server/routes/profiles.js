const router = require('express').Router();
const profileController = require('../controllers/profileController');
const authenticate = require('../middleware/authenticate');
const validateObjectId = require('../middleware/validateObjectId');

// Profile stats (any authenticated user can view any user's profile)
router.get(
  '/:userId/stats',
  authenticate,
  validateObjectId('userId'),
  profileController.getStats
);

router.get(
  '/:userId/posts',
  authenticate,
  validateObjectId('userId'),
  profileController.getPosts
);

router.get(
  '/:userId/answers',
  authenticate,
  validateObjectId('userId'),
  profileController.getAnswers
);

module.exports = router;
