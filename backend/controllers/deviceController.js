const { v4: uuidv4 } = require('uuid');
const dataStore = require('../services/dataStore');
const { isUserAuthorizedForDevice } = require('../middleware/authMiddleware');

async function registerDevice(req, res) {
  try {
    const { deviceId, name, type = 'GREENHOUSE', farmId, greenhouseId, storageUnitId } = req.body;
    if (!deviceId) {
      return res.status(400).json({ error: 'deviceId is required.' });
    }

    const existing = await dataStore.getById('devices', deviceId);
    if (existing) {
      return res.status(409).json({ error: `Device ${deviceId} is already registered.` });
    }

    const newDevice = {
      id: deviceId,
      name: name || `${type} Node (${deviceId})`,
      type,
      ownerId: req.user.id || req.user.uid,
      farmId: farmId || req.user.farmIds?.[0] || null,
      greenhouseId: greenhouseId || null,
      storageUnitId: storageUnitId || null,
      status: 'Online',
      battery: 100,
      firmwareVersion: 'v2.4.1',
      lastSyncAt: new Date().toISOString(),
      actuators: type === 'GREENHOUSE' ? { exhaustFan: 'OFF', waterPump: 'OFF', growLight: 'OFF' } : {},
      latestReading:
        type === 'GREENHOUSE'
          ? { temperature: 28.5, humidity: 65, lightIntensity: 850, soilMoisture: 48, timestamp: new Date().toISOString() }
          : { temperature: 4.5, humidity: 88, ethylenePpm: 1.2, battery: 100, timestamp: new Date().toISOString() },
      createdAt: new Date().toISOString(),
    };

    await dataStore.set('devices', deviceId, newDevice);

    await dataStore.add('audit_logs', `audit_${uuidv4().slice(0, 8)}`, {
      actorId: req.user.id || req.user.uid,
      actorRole: req.user.role,
      action: 'DEVICE_REGISTERED',
      targetId: deviceId,
      detail: `Registered ${type} device ${deviceId}`,
      createdAt: new Date().toISOString(),
    });

    return res.status(201).json({ device: newDevice });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

async function listDevices(req, res) {
  try {
    const allDevices = await dataStore.getAll('devices');
    const authorized = allDevices.filter((d) => isUserAuthorizedForDevice(req.user, d));
    return res.json({ devices: authorized });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

/**
 * Queue an authorized ON/OFF actuator command (`PENDING_ACK`) in `device_commands`
 * (kept strictly separate from `sensor_readings`) and log an audit event.
 */
async function sendCommand(req, res) {
  try {
    const { id } = req.params;
    const { actuator, desiredState, simulateAck = true } = req.body;

    const validActuators = ['exhaustFan', 'waterPump', 'growLight'];
    const validStates = ['ON', 'OFF'];

    if (!validActuators.includes(actuator)) {
      return res.status(400).json({ error: `Invalid actuator. Allowed: ${validActuators.join(', ')}` });
    }
    if (!validStates.includes(desiredState)) {
      return res.status(400).json({ error: 'desiredState must be ON or OFF.' });
    }

    const device = await dataStore.getById('devices', id);
    if (!device) {
      return res.status(404).json({ error: 'Device not found.' });
    }
    if (!isUserAuthorizedForDevice(req.user, device)) {
      return res.status(403).json({ error: 'Not authorized to control this device.' });
    }

    const cmdId = `cmd_${uuidv4().slice(0, 8)}`;
    const command = {
      id: cmdId,
      deviceId: id,
      actuator,
      desiredState,
      status: 'PENDING_ACK',
      source: 'USER_DASHBOARD',
      issuedBy: req.user.id || req.user.uid,
      issuedByRole: req.user.role,
      createdAt: new Date().toISOString(),
      ackedAt: null,
    };

    await dataStore.add('device_commands', cmdId, command);

    await dataStore.add('audit_logs', `audit_${uuidv4().slice(0, 8)}`, {
      actorId: req.user.id || req.user.uid,
      actorRole: req.user.role,
      action: 'DEVICE_COMMAND_QUEUED',
      targetId: id,
      detail: `Queued ${actuator} -> ${desiredState} (${cmdId})`,
      createdAt: new Date().toISOString(),
    });

    // In demo/online mode, simulate ESP32 polling & ACK after a brief 1.5s delay so UI shows PENDING_ACK -> CONFIRMED
    if (simulateAck && process.env.DEMO_MODE !== 'false') {
      setTimeout(async () => {
        try {
          const latestDev = await dataStore.getById('devices', id);
          if (!latestDev) return;
          await dataStore.update('device_commands', cmdId, {
            status: 'CONFIRMED',
            ackedAt: new Date().toISOString(),
          });
          await dataStore.update('devices', id, {
            actuators: {
              ...(latestDev.actuators || {}),
              [actuator]: desiredState,
            },
            lastSyncAt: new Date().toISOString(),
          });
        } catch (e) {
          console.error('[DeviceACKSim] Failed:', e.message);
        }
      }, 1500);
    }

    return res.status(202).json({ command });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

/**
 * ESP32 polls pending commands or acknowledges execution.
 */
async function getCommands(req, res) {
  try {
    const { id } = req.params;
    const commands = await dataStore.query('device_commands', [['deviceId', '==', id]], {
      orderBy: 'createdAt',
      orderDir: 'desc',
      limit: 20,
    });
    return res.json({ commands });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

async function ackCommand(req, res) {
  try {
    const { id } = req.params;
    const { commandId, status = 'CONFIRMED' } = req.body;
    const cmd = await dataStore.getById('device_commands', commandId);
    if (!cmd || cmd.deviceId !== id) {
      return res.status(404).json({ error: 'Command not found for this device.' });
    }

    const updatedCmd = await dataStore.update('device_commands', commandId, {
      status,
      ackedAt: new Date().toISOString(),
    });

    const device = await dataStore.getById('devices', id);
    if (device && status === 'CONFIRMED') {
      await dataStore.update('devices', id, {
        actuators: {
          ...(device.actuators || {}),
          [cmd.actuator]: cmd.desiredState,
        },
        lastSyncAt: new Date().toISOString(),
      });
    }

    return res.json({ command: updatedCmd });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

module.exports = {
  registerDevice,
  listDevices,
  sendCommand,
  getCommands,
  ackCommand,
};
