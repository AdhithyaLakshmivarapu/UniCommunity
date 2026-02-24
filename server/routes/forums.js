const router = require('express').Router();
const forumController = require('../controllers/forumController');
const authenticate = require('../middleware/authenticate');
const { authorize } = require('../middleware/authorize');
const validateObjectId = require('../middleware/validateObjectId');

// Public: list & get
router.get('/', forumController.list);
router.get('/:id', validateObjectId('id'), forumController.getById);

// Admin only
router.post('/', authenticate, authorize('forum:create'), forumController.create);
router.put(
  '/:id',
  authenticate,
  authorize('forum:update'),
  validateObjectId('id'),
  forumController.update
);
router.delete(
  '/:id',
  authenticate,
  authorize('forum:delete'),
  validateObjectId('id'),
  forumController.remove
);

module.exports = router;
