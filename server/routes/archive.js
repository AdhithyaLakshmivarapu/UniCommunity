const router = require('express').Router();
const archiveController = require('../controllers/archiveController');
const authenticate = require('../middleware/authenticate');
const validateObjectId = require('../middleware/validateObjectId');

// Archive is viewable by all authenticated users
router.get('/', authenticate, archiveController.list);
router.get(
  '/:id',
  authenticate,
  validateObjectId('id'),
  archiveController.getById
);

module.exports = router;
