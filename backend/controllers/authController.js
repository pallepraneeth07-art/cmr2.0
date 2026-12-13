const { v4: uuidv4 } = require('uuid');
const dataStore = require('../services/dataStore');
const { createDemoToken } = require('../middleware/authMiddleware');

const VALID_ROLES = ['Farmer', 'Nursery Owner', 'Driver', 'Storage Owner', 'Administrator'];

// In-memory OTP store for onboarding & login verification (demo/sandbox safe)
const otpStore = new Map();

async function register(req, res) {
  try {
    const { uid, name, phone, role = 'Farmer', language = 'en', state = '', farmName, deviceId } = req.body;

    if (!phone) {
      return res.status(400).json({ error: 'Mobile number is required.' });
    }
    if (!VALID_ROLES.includes(role)) {
      return res.status(400).json({ error: `Invalid role. Must be one of: ${VALID_ROLES.join(', ')}` });
    }

    const normalizedPhone = phone.startsWith('+') ? phone : `+91${phone.replace(/\D/g, '').slice(-10)}`;
    const existing = await dataStore.query('users', [['phone', '==', normalizedPhone]]);
    const userId = uid || (existing[0]?.id) || `user_${uuidv4().slice(0, 8)}`;

    let farmIds = existing[0]?.farmIds || [];
    if (farmName && farmIds.length === 0) {
      const farmId = `farm_${uuidv4().slice(0, 8)}`;
      await dataStore.set('farms', farmId, {
        id: farmId,
        name: farmName,
        ownerId: userId,
        location: state || 'India',
        createdAt: new Date().toISOString(),
      });
      farmIds = [farmId];
    }

    const userProfile = {
      id: userId,
      uid: userId,
      name: name || `AgriSmart ${role}`,
      phone: normalizedPhone,
      role,
      language,
      state,
      farmIds,
      assignedShipmentIds: existing[0]?.assignedShipmentIds || ['ship_101'],
      createdAt: existing[0]?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await dataStore.set('users', userId, userProfile);

    // Optionally bind initial ESP32 device during 6-step onboarding
    if (deviceId) {
      const existingDev = await dataStore.getById('devices', deviceId);
      if (!existingDev) {
        const ghId = `gh_${uuidv4().slice(0, 6)}`;
        await dataStore.set('devices', deviceId, {
          id: deviceId,
          name: `${farmName || 'My Farm'} Controller`,
          type: 'GREENHOUSE',
          ownerId: userId,
          farmId: farmIds[0] || null,
          greenhouseId: ghId,
          status: 'Online',
          battery: 95,
          lastSyncAt: new Date().toISOString(),
          actuators: { exhaustFan: 'OFF', waterPump: 'OFF', growLight: 'OFF' },
          latestReading: {
            temperature: 28.5,
            humidity: 65,
            lightIntensity: 850,
            soilMoisture: 48,
            timestamp: new Date().toISOString(),
          },
        });
        await dataStore.set('greenhouses', ghId, {
          id: ghId,
          name: `${farmName || 'Main'} Greenhouse`,
          farmId: farmIds[0] || null,
          ownerId: userId,
          deviceId,
          recipeId: 'recipe_tomato_veg',
          status: 'Online',
        });
      }
    }

    await dataStore.add('audit_logs', `audit_${uuidv4().slice(0, 8)}`, {
      actorId: userId,
      actorRole: role,
      action: 'USER_REGISTERED',
      targetId: userId,
      detail: `Registered ${role} account (${normalizedPhone})`,
      createdAt: new Date().toISOString(),
    });

    const token = createDemoToken(userProfile);
    return res.status(201).json({ user: userProfile, token });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

async function login(req, res) {
  try {
    const { phone, role } = req.body;
    if (!phone && !role) {
      return res.status(400).json({ error: 'Phone number or demo role is required.' });
    }

    let user = null;
    if (phone) {
      const normalized = phone.startsWith('+') ? phone : `+91${phone.replace(/\D/g, '').slice(-10)}`;
      const matches = await dataStore.query('users', [['phone', '==', normalized]]);
      user = matches[0] || null;
    }

    if (!user && role) {
      const matches = await dataStore.query('users', [['role', '==', role]]);
      user = matches[0] || null;
    }

    if (!user) {
      return res.status(404).json({ error: 'Account not found. Please register or use Demo Mode.' });
    }

    const token = createDemoToken(user);
    return res.json({ user, token });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

async function getMe(req, res) {
  return res.json({ user: req.user });
}

async function requestOtp(req, res) {
  const { phone } = req.body;
  if (!phone) return res.status(400).json({ error: 'Phone number required.' });
  const code = '123456'; // Standard demo OTP
  otpStore.set(phone, { code, expiresAt: Date.now() + 5 * 60 * 1000 });
  return res.json({
    sent: true,
    message: 'OTP dispatched via AgriSmart SMS Gateway.',
    demoHint: 'Use 123456 in Demo Mode',
  });
}

async function verifyOtp(req, res) {
  const { phone, otp } = req.body;
  if (!phone || !otp) return res.status(400).json({ error: 'Phone and OTP required.' });
  const record = otpStore.get(phone);
  if (otp === '123456' || (record && record.code === otp && record.expiresAt > Date.now())) {
    otpStore.delete(phone);
    return res.json({ verified: true });
  }
  return res.status(400).json({ verified: false, error: 'Invalid or expired OTP.' });
}

module.exports = {
  register,
  login,
  getMe,
  requestOtp,
  verifyOtp,
};
