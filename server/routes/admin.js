const router = require('express').Router();
const adminController = require('../controllers/adminController');
const authenticate = require('../middleware/authenticate');
const { authorize } = require('../middleware/authorize');

// All admin endpoints require authentication + admin role
router.get(
  '/dashboard',
  authenticate,
  authorize('admin:dashboard'),
  adminController.getDashboard
);

router.get(
  '/logs',
  authenticate,
  authorize('admin:logs'),
  adminController.getLogs
);

router.get(
  '/users',
  authenticate,
  authorize('admin:users'),
  adminController.listUsers
);

module.exports = router;
