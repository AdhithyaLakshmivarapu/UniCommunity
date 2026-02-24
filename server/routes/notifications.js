const router = require('express').Router();
const notificationController = require('../controllers/notificationController');
const authenticate = require('../middleware/authenticate');
const { authorize } = require('../middleware/authorize');
const validateObjectId = require('../middleware/validateObjectId');

// All notification endpoints require authentication
router.get(
  '/',
  authenticate,
  authorize('notification:list'),
  notificationController.list
);

router.get(
  '/unread-count',
  authenticate,
  notificationController.getUnreadCount
);

router.patch(
  '/read-all',
  authenticate,
  authorize('notification:read'),
  notificationController.markAllRead
);

router.patch(
  '/:id/read',
  authenticate,
  authorize('notification:read'),
  validateObjectId('id'),
  notificationController.markRead
);

module.exports = router;
