const express = require('express');
const router = express.Router();
const coldChainController = require('../controllers/coldChainController');
const { authenticateUser, verifyDeviceOrUser, requireRole } = require('../middleware/authMiddleware');

router.get('/shipments', authenticateUser, coldChainController.listShipments);
router.post('/shipments', authenticateUser, requireRole('Farmer', 'Nursery Owner', 'Storage Owner', 'Driver', 'Administrator'), coldChainController.createShipment);
router.get('/shipments/:id', (req, res, next) => {
  if (req.query.public === 'true' && !req.headers.authorization) return next();
  return authenticateUser(req, res, next);
}, coldChainController.getShipment);
router.get('/shipments/:id/location', authenticateUser, coldChainController.getShipmentLocations);

router.post('/coldchain/readings', verifyDeviceOrUser, coldChainController.ingestColdChainReadings);

router.get('/storage-units', authenticateUser, coldChainController.listStorageUnits);
router.post('/storage-units', authenticateUser, requireRole('Storage Owner', 'Farmer', 'Administrator'), coldChainController.createStorageUnit);

module.exports = router;
