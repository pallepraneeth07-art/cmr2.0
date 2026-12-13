const express = require('express');
const router = express.Router();
const deviceController = require('../controllers/deviceController');
const { authenticateUser, verifyDeviceOrUser, requireRole } = require('../middleware/authMiddleware');

router.post('/', authenticateUser, requireRole('Farmer', 'Nursery Owner', 'Storage Owner', 'Administrator'), deviceController.registerDevice);
router.get('/', authenticateUser, deviceController.listDevices);
router.post('/:id/commands', authenticateUser, requireRole('Farmer', 'Nursery Owner', 'Storage Owner', 'Administrator'), deviceController.sendCommand);
router.get('/:id/commands', verifyDeviceOrUser, deviceController.getCommands);
router.post('/:id/commands/ack', verifyDeviceOrUser, deviceController.ackCommand);

module.exports = router;
