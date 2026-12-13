const { v4: uuidv4 } = require('uuid');
const dataStore = require('../services/dataStore');
const { evaluateGreenhouseTelemetry } = require('../services/alertEngine');
const { isUserAuthorizedForDevice } = require('../middleware/authMiddleware');

async function listGreenhouses(req, res) {
  try {
    const all = await dataStore.getAll('greenhouses');
    const devices = await dataStore.getAll('devices');
    const recipes = await dataStore.getAll('crop_recipes');

    const authorized = all.filter((gh) => {
      if (req.user.role === 'Administrator') return true;
      if (gh.ownerId === req.user.id || gh.ownerId === req.user.uid) return true;
      if (Array.isArray(req.user.farmIds) && req.user.farmIds.includes(gh.farmId)) return true;
      return false;
    });

    const enriched = authorized.map((gh) => ({
      ...gh,
      device: devices.find((d) => d.id === gh.deviceId) || null,
      recipe: recipes.find((r) => r.id === gh.recipeId) || null,
    }));

    return res.json({ greenhouses: enriched, recipes });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

async function getGreenhouse(req, res) {
  try {
    const { id } = req.params;
    const gh = (await dataStore.getById('greenhouses', id)) || (await dataStore.query('greenhouses', [['deviceId', '==', id]]))[0];
    if (!gh) {
      return res.status(404).json({ error: 'Greenhouse not found.' });
    }

    const device = await dataStore.getById('devices', gh.deviceId);
    if (device && !isUserAuthorizedForDevice(req.user, device) && req.user.role !== 'Administrator') {
      return res.status(403).json({ error: 'Access denied to this greenhouse.' });
    }

    const recipe = gh.recipeId ? await dataStore.getById('crop_recipes', gh.recipeId) : null;
    const readings = await dataStore.query('sensor_readings', [['deviceId', '==', gh.deviceId]], {
      orderBy: 'timestamp',
      orderDir: 'asc',
      limit: 50,
    });
    const commands = await dataStore.query('device_commands', [['deviceId', '==', gh.deviceId]], {
      orderBy: 'createdAt',
      orderDir: 'desc',
      limit: 15,
    });

    return res.json({
      greenhouse: gh,
      device,
      recipe,
      readings,
      commands,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

/**
 * Ingest ESP32 greenhouse telemetry (single object or batch array for offline sync).
 * Runs hysteresis-based alert evaluation and returns pending commands for the ESP32.
 */
async function ingestReadings(req, res) {
  try {
    const payload = req.body;
    const readingsList = Array.isArray(payload.readings)
      ? payload.readings
      : Array.isArray(payload)
        ? payload
        : [payload];

    if (readingsList.length === 0) {
      return res.status(400).json({ error: 'At least one telemetry reading is required.' });
    }

    const results = [];
    const deviceIdsSeen = new Set();

    for (const item of readingsList) {
      const deviceId = item.deviceId || payload.deviceId;
      if (!deviceId) {
        return res.status(400).json({ error: 'deviceId is required on telemetry payload.' });
      }
      deviceIdsSeen.add(deviceId);

      const device = await dataStore.getById('devices', deviceId);
      if (!device) {
        return res.status(404).json({ error: `Device ${deviceId} is not registered.` });
      }

      const reading = {
        id: `sr_${uuidv4().slice(0, 8)}`,
        deviceId,
        module: 'GREENHOUSE',
        temperature: Number(item.temperature),
        humidity: Number(item.humidity),
        lightIntensity: Number(item.lightIntensity),
        soilMoisture: Number(item.soilMoisture),
        offlineBuffered: Boolean(item.offlineBuffered),
        timestamp: item.timestamp || new Date().toISOString(),
      };

      await dataStore.add('sensor_readings', reading.id, reading);

      const ghMatches = await dataStore.query('greenhouses', [['deviceId', '==', deviceId]]);
      const greenhouse = ghMatches[0] || null;
      const recipe = greenhouse?.recipeId ? await dataStore.getById('crop_recipes', greenhouse.recipeId) : null;
      const user = device.ownerId ? await dataStore.getById('users', device.ownerId) : null;

      await dataStore.update('devices', deviceId, {
        status: 'Online',
        lastSyncAt: new Date().toISOString(),
        latestReading: reading,
      });

      const evaluation = await evaluateGreenhouseTelemetry({
        device,
        greenhouse,
        recipe,
        reading,
        user,
      });

      results.push({ reading, ...evaluation });
    }

    // Fetch pending commands so ESP32 can pick them up on its sync cycle
    const primaryDeviceId = Array.from(deviceIdsSeen)[0];
    const pendingCommands = await dataStore.query('device_commands', [
      ['deviceId', '==', primaryDeviceId],
      ['status', '==', 'PENDING_ACK'],
    ]);

    return res.status(201).json({
      ingestedCount: results.length,
      results,
      pendingCommands,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

async function updateRecipe(req, res) {
  try {
    const { id } = req.params;
    const gh = await dataStore.getById('greenhouses', id);
    if (!gh) return res.status(404).json({ error: 'Greenhouse not found.' });

    const {
      crop,
      growthStage,
      minTemp,
      maxTemp,
      minHumidity,
      maxHumidity,
      minLight,
      maxLight,
      minSoilMoisture,
      maxSoilMoisture,
      autoControl,
    } = req.body;

    const recipeId = gh.recipeId || `recipe_${uuidv4().slice(0, 8)}`;
    const updatedRecipe = await dataStore.set('crop_recipes', recipeId, {
      id: recipeId,
      name: `${crop || 'Custom'} – ${growthStage || 'Active'}`,
      crop: crop || 'Tomato',
      growthStage: growthStage || 'Vegetative',
      minTemp: Number(minTemp),
      maxTemp: Number(maxTemp),
      minHumidity: Number(minHumidity),
      maxHumidity: Number(maxHumidity),
      minLight: Number(minLight),
      maxLight: Number(maxLight),
      minSoilMoisture: Number(minSoilMoisture),
      maxSoilMoisture: Number(maxSoilMoisture),
      autoControl: Boolean(autoControl),
      updatedAt: new Date().toISOString(),
    });

    await dataStore.update('greenhouses', id, { recipeId });

    await dataStore.add('audit_logs', `audit_${uuidv4().slice(0, 8)}`, {
      actorId: req.user.id || req.user.uid,
      actorRole: req.user.role,
      action: 'CROP_RECIPE_UPDATED',
      targetId: id,
      detail: `Updated crop recipe to ${updatedRecipe.crop} (${updatedRecipe.growthStage})`,
      createdAt: new Date().toISOString(),
    });

    return res.json({ recipe: updatedRecipe });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

async function listNurseryZones(req, res) {
  try {
    const zones = await dataStore.getAll('nursery_zones');
    const authorized = zones.filter((z) => {
      if (req.user.role === 'Administrator' || req.user.role === 'Nursery Owner') return true;
      if (z.ownerId === req.user.id || z.ownerId === req.user.uid) return true;
      if (Array.isArray(req.user.farmIds) && req.user.farmIds.includes(z.farmId)) return true;
      return false;
    });
    return res.json({ zones: authorized });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

async function createNurseryZone(req, res) {
  try {
    const { name, crop, growthStage, deviceId, recipeId } = req.body;
    if (!name || !crop) return res.status(400).json({ error: 'Zone name and crop are required.' });

    const zone = {
      id: `zone_${uuidv4().slice(0, 6)}`,
      name,
      crop,
      growthStage: growthStage || 'Seedling',
      farmId: req.user.farmIds?.[0] || 'farm_1',
      ownerId: req.user.id || req.user.uid,
      deviceId: deviceId || `ESP32-GH-${Math.floor(100 + Math.random() * 899)}`,
      recipeId: recipeId || 'recipe_tomato_veg',
      temperature: 27.0,
      humidity: 68,
      soilMoisture: 54,
      lightIntensity: 900,
      status: 'Normal',
      createdAt: new Date().toISOString(),
    };
    await dataStore.set('nursery_zones', zone.id, zone);
    return res.status(201).json({ zone });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

module.exports = {
  listGreenhouses,
  getGreenhouse,
  ingestReadings,
  updateRecipe,
  listNurseryZones,
  createNurseryZone,
};
