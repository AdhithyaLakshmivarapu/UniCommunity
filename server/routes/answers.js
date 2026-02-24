const router = require('express').Router();
const answerController = require('../controllers/answerController');
const authenticate = require('../middleware/authenticate');
const { authorize } = require('../middleware/authorize');
const validateObjectId = require('../middleware/validateObjectId');

// Protected
router.post(
  '/',
  authenticate,
  authorize('answer:create'),
  answerController.create
);
router.put(
  '/:id',
  authenticate,
  authorize('answer:edit'),
  validateObjectId('id'),
  answerController.edit
);
router.delete(
  '/:id',
  authenticate,
  authorize('answer:delete'),
  validateObjectId('id'),
  answerController.softDelete
);
router.patch(
  '/:id/restore',
  authenticate,
  authorize('answer:restore'),
  validateObjectId('id'),
  answerController.restore
);

// Verification (faculty/admin)
router.patch(
  '/:id/verify',
  authenticate,
  authorize('answer:verify'),
  validateObjectId('id'),
  answerController.verify
);
router.patch(
  '/:id/unverify',
  authenticate,
  authorize('answer:unverify'),
  validateObjectId('id'),
  answerController.unverify
);

module.exports = router;
