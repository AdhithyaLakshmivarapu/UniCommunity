const router = require('express').Router();
const reportController = require('../controllers/reportController');
const authenticate = require('../middleware/authenticate');
const { authorize } = require('../middleware/authorize');
const validateObjectId = require('../middleware/validateObjectId');
const { reportLimiter } = require('../middleware/rateLimiter');

// Create a report (any authenticated user)
router.post(
  '/',
  authenticate,
  authorize('report:create'),
  reportLimiter,
  reportController.create
);

// Admin: list reports
router.get(
  '/',
  authenticate,
  authorize('report:list'),
  reportController.list
);

// Admin: get report detail
router.get(
  '/:id',
  authenticate,
  authorize('report:list'),
  validateObjectId('id'),
  reportController.getById
);

// Admin: resolve report
router.patch(
  '/:id/resolve',
  authenticate,
  authorize('report:resolve'),
  validateObjectId('id'),
  reportController.resolve
);

// Admin: dismiss report
router.patch(
  '/:id/dismiss',
  authenticate,
  authorize('report:dismiss'),
  validateObjectId('id'),
  reportController.dismiss
);

module.exports = router;
