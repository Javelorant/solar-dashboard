const express = require('express');
const router  = express.Router();
const { getCurrent, getHistory, getFinancials, getPredictions, injectFault } = require('../controllers/dashboardController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
router.get('/:siteId/current',     getCurrent);
router.get('/:siteId/history',     getHistory);
router.get('/:siteId/financial',   getFinancials);
router.get('/:siteId/predictions', getPredictions);
router.post('/:siteId/inject-fault', injectFault);

module.exports = router;
