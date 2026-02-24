const router = require('express').Router();
const authController = require('../controllers/authController');
const authenticate = require('../middleware/authenticate');
const { authorize } = require('../middleware/authorize');
const validateObjectId = require('../middleware/validateObjectId');
const { loginLimiter } = require('../middleware/rateLimiter');

// Public
router.post('/register', authController.register);
router.post('/login', loginLimiter, authController.login);

// Protected
router.get('/me', authenticate, authController.getProfile);

// Admin: user management
router.patch(
  '/users/:userId/role',
  authenticate,
  authorize('user:changeRole'),
  validateObjectId('userId'),
  authController.changeUserRole
);
router.patch(
  '/users/:userId/status',
  authenticate,
  authorize('user:changeStatus'),
  validateObjectId('userId'),
  authController.changeUserStatus
);

// Admin: faculty approval flow
router.get(
  '/pending',
  authenticate,
  authorize('admin:pending'),
  authController.listPending
);
router.patch(
  '/users/:userId/approve',
  authenticate,
  authorize('admin:approve'),
  validateObjectId('userId'),
  authController.approveUser
);
router.delete(
  '/users/:userId/reject',
  authenticate,
  authorize('admin:reject'),
  validateObjectId('userId'),
  authController.rejectUser
);

module.exports = router;
