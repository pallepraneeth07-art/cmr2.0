const express = require('express');
const router = express.Router();
const alertController = require('../controllers/alertController');
const { authenticateUser, requireRole } = require('../middleware/authMiddleware');

router.get('/alerts', authenticateUser, alertController.listAlerts);
router.post('/alerts/:id/acknowledge', authenticateUser, alertController.acknowledgeAlert);
router.get('/audit-logs', authenticateUser, requireRole('Administrator', 'Farmer', 'Nursery Owner', 'Storage Owner'), alertController.getAuditLogs);

module.exports = router;
