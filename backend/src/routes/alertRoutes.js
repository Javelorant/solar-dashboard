const express = require('express');
const router  = express.Router();
const { getAlerts, getSummary, markRead, markAllRead, resolveAlert, deleteAlert } = require('../controllers/alertController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
router.get('/:siteId',            getAlerts);
router.get('/:siteId/summary',    getSummary);
router.patch('/:siteId/read-all', markAllRead);
router.patch('/:alertId/read',    markRead);
router.patch('/:alertId/resolve', resolveAlert);
router.delete('/:alertId',        deleteAlert);

module.exports = router;
