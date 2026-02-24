const router = require('express').Router();
const postController = require('../controllers/postController');
const authenticate = require('../middleware/authenticate');
const { authorize } = require('../middleware/authorize');
const validateObjectId = require('../middleware/validateObjectId');
const { postLimiter } = require('../middleware/rateLimiter');
const { validatePostCreate, validatePostEdit } = require('../middleware/validatePost');

// Public: list & get
router.get('/', postController.list);
router.get('/:id', validateObjectId('id'), postController.getById);

// Protected
router.post(
  '/',
  authenticate,
  authorize('post:create'),
  postLimiter,
  validatePostCreate,
  postController.create
);
router.put(
  '/:id',
  authenticate,
  authorize('post:edit'),
  validateObjectId('id'),
  validatePostEdit,
  postController.edit
);
router.delete(
  '/:id',
  authenticate,
  authorize('post:delete'),
  validateObjectId('id'),
  postController.softDelete
);
router.patch(
  '/:id/restore',
  authenticate,
  authorize('post:restore'),
  validateObjectId('id'),
  postController.restore
);

module.exports = router;
