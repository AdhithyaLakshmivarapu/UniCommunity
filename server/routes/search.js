const router = require('express').Router();
const searchController = require('../controllers/searchController');

// Public search endpoint (no auth needed for browsing)
router.get('/', searchController.search);

module.exports = router;
