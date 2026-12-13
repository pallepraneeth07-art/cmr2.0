const crypto = require('crypto');
const { getAuth, isFirebaseConfigured } = require('../config/firebaseAdmin');
const dataStore = require('../services/dataStore');

const DEMO_SECRET = process.env.DEMO_TOKEN_SECRET || 'agrismart-demo-session-secret';

function createDemoToken(user) {
  const payload = Buffer.from(
    JSON.stringify({
      uid: user.id || user.uid,
      role: user.role,
      phone: user.phone,
      iat: Date.now(),
    })
  ).toString('base64url');

  const sig = crypto.createHmac('sha256', DEMO_SECRET).update(payload).digest('base64url');
  return `demo.${payload}.${sig}`;
}

function verifyDemoToken(token) {
  const parts = token.split('.');
  if (parts.length !== 3 || parts[0] !== 'demo') return null;
  const [, payload, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', DEMO_SECRET).update(payload).digest('base64url');
  if (sig !== expectedSig) return null;
  try {
    return JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
  } catch {
    return null;
  }
}

/**
 * Authenticates requests using either Firebase ID Token or Demo Mode Token.
 */
async function authenticateUser(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;

    if (!token) {
      return res.status(401).json({ error: 'Authentication token required.' });
    }

    // 1. Demo session token (accepted when DEMO_MODE is not explicitly 'false')
    if (token.startsWith('demo.') && process.env.DEMO_MODE !== 'false') {
      const decoded = verifyDemoToken(token);
      if (!decoded) {
        return res.status(401).json({ error: 'Invalid demo session token.' });
      }
      const userRecord = await dataStore.getById('users', decoded.uid);
      req.user = userRecord || {
        id: decoded.uid,
        uid: decoded.uid,
        role: decoded.role || 'Farmer',
        phone: decoded.phone,
        farmIds: [],
        assignedShipmentIds: [],
      };
      return next();
    }

    // 2. Firebase Auth ID token
    if (isFirebaseConfigured()) {
      const decoded = await getAuth().verifyIdToken(token);
      const userRecord = await dataStore.getById('users', decoded.uid);
      req.user = userRecord || {
        id: decoded.uid,
        uid: decoded.uid,
        email: decoded.email,
        phone: decoded.phone_number,
        role: decoded.role || 'Farmer',
        farmIds: [],
        assignedShipmentIds: [],
      };
      return next();
    }

    return res.status(401).json({ error: 'Invalid or unsupported authentication token.' });
  } catch (err) {
    return res.status(401).json({ error: 'Unauthorized: ' + err.message });
  }
}

/**
 * RBAC middleware restricting access to specific roles.
 */
function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required.' });
    }
    if (req.user.role === 'Administrator' || allowedRoles.includes(req.user.role)) {
      return next();
    }
    return res.status(403).json({
      error: `Access denied for role '${req.user.role}'. Required: ${allowedRoles.join(', ')}`,
    });
  };
}

/**
 * Check if authenticated user is authorized for a given device.
 */
function isUserAuthorizedForDevice(user, device) {
  if (!user || !device) return false;
  if (user.role === 'Administrator') return true;
  if (device.ownerId === user.id || device.ownerId === user.uid) return true;
  if (device.driverId && (device.driverId === user.id || device.driverId === user.uid)) return true;
  if (device.farmId && Array.isArray(user.farmIds) && user.farmIds.includes(device.farmId)) return true;
  if (device.shipmentId && Array.isArray(user.assignedShipmentIds) && user.assignedShipmentIds.includes(device.shipmentId)) return true;
  return false;
}

/**
 * Check if authenticated user is authorized for a given shipment.
 */
function isUserAuthorizedForShipment(user, shipment) {
  if (!user || !shipment) return false;
  if (user.role === 'Administrator') return true;
  if (shipment.ownerId === user.id || shipment.ownerId === user.uid) return true;
  if (shipment.driverId === user.id || shipment.driverId === user.uid) return true;
  if (Array.isArray(user.assignedShipmentIds) && user.assignedShipmentIds.includes(shipment.id)) return true;
  return false;
}

/**
 * Verify ESP32 device ingestion key (`x-device-key`) or authenticated user token (for dashboard simulator).
 */
async function verifyDeviceOrUser(req, res, next) {
  const deviceKey = req.headers['x-device-key'];
  const expectedSecret = process.env.IOT_INGEST_SECRET || 'agrismart-esp32-dev-key-change-in-prod';

  if (deviceKey && deviceKey === expectedSecret) {
    req.isDeviceRequest = true;
    return next();
  }

  // Allow authenticated users (e.g., demo telemetry simulator) if bearer token is present
  if (req.headers.authorization) {
    return authenticateUser(req, res, next);
  }

  return res.status(401).json({ error: 'Valid x-device-key header or user authorization required.' });
}

module.exports = {
  createDemoToken,
  authenticateUser,
  requireRole,
  isUserAuthorizedForDevice,
  isUserAuthorizedForShipment,
  verifyDeviceOrUser,
};
