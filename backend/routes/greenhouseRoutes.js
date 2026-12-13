const express = require('express');
const router = express.Router();
const greenhouseController = require('../controllers/greenhouseController');
const { authenticateUser, verifyDeviceOrUser, requireRole } = require('../middleware/authMiddleware');

router.get('/greenhouses', authenticateUser, greenhouseController.listGreenhouses);
router.get('/greenhouse/:id', authenticateUser, greenhouseController.getGreenhouse);
router.post('/greenhouse/readings', verifyDeviceOrUser, greenhouseController.ingestReadings);
router.put('/greenhouse/:id/recipe', authenticateUser, requireRole('Farmer', 'Nursery Owner', 'Administrator'), greenhouseController.updateRecipe);

router.get('/nursery/zones', authenticateUser, greenhouseController.listNurseryZones);
router.post('/nursery/zones', authenticateUser, requireRole('Farmer', 'Nursery Owner', 'Administrator'), greenhouseController.createNurseryZone);

module.exports = router;
