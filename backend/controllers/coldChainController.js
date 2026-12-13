const { v4: uuidv4 } = require('uuid');
const dataStore = require('../services/dataStore');
const { evaluateColdChainTelemetry } = require('../services/alertEngine');
const { isUserAuthorizedForShipment } = require('../middleware/authMiddleware');

// Simple coordinate lookup for common Indian cities to place new shipments neatly on Leaflet
const CITY_COORDS = {
  hyderabad: { lat: 17.385, lng: 78.4867 },
  siddipet: { lat: 18.1019, lng: 78.8521 },
  chennai: { lat: 13.0827, lng: 80.2707 },
  bengaluru: { lat: 12.9716, lng: 77.5946 },
  bangalore: { lat: 12.9716, lng: 77.5946 },
  mumbai: { lat: 19.076, lng: 72.8777 },
  nashik: { lat: 19.9975, lng: 73.7898 },
  pune: { lat: 18.5204, lng: 73.8567 },
  delhi: { lat: 28.7041, lng: 77.1025 },
  vijayawada: { lat: 16.5062, lng: 80.648 },
  guntur: { lat: 16.3067, lng: 80.4365 },
  visakhapatnam: { lat: 17.6868, lng: 83.2185 },
};

function resolveCoords(placeName, fallback) {
  if (!placeName) return fallback;
  const lower = placeName.toLowerCase();
  for (const [city, coords] of Object.entries(CITY_COORDS)) {
    if (lower.includes(city)) return coords;
  }
  return fallback;
}

async function listShipments(req, res) {
  try {
    const all = await dataStore.getAll('shipments', { orderBy: 'createdAt', orderDir: 'desc' });
    const authorized = all.filter((s) => isUserAuthorizedForShipment(req.user, s));
    return res.json({ shipments: authorized });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

async function createShipment(req, res) {
  try {
    const {
      shipmentId,
      farmerName,
      mobileNumber,
      produceType,
      quantity,
      startLocation,
      destination,
      vehicleNumber,
      deviceId,
      expectedDeliveryDate,
      minTemp = 2,
      maxTemp = 8,
      maxEthylene = 4.0,
    } = req.body;

    if (!farmerName || !produceType || !startLocation || !destination) {
      return res.status(400).json({ error: 'farmerName, produceType, startLocation, and destination are required.' });
    }

    const id = shipmentId || `ship_${uuidv4().slice(0, 6)}`;
    const trackingId = `AGRI-TRK-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 8999)}`;
    const startCoords = resolveCoords(startLocation, { lat: 17.385, lng: 78.4867 });
    const destCoords = resolveCoords(destination, { lat: 12.9716, lng: 77.5946 });

    const shipment = {
      id,
      trackingId,
      farmerName,
      ownerId: req.user.id || req.user.uid,
      driverId: req.user.role === 'Driver' ? req.user.id : 'user_driver_1',
      mobileNumber: mobileNumber || req.user.phone || '+919876543210',
      produceType,
      quantity: quantity || '1,000 kg',
      startLocation,
      startCoords,
      destination,
      destCoords,
      currentCoords: startCoords,
      vehicleNumber: vehicleNumber || 'TS-09-TR-1001',
      deviceId: deviceId || `ESP32-CC-${Math.floor(200 + Math.random() * 799)}`,
      expectedDeliveryDate: expectedDeliveryDate || new Date(Date.now() + 86400000).toISOString().slice(0, 10),
      status: 'In Transit',
      minTemp: Number(minTemp),
      maxTemp: Number(maxTemp),
      minHumidity: 80,
      maxHumidity: 95,
      maxEthylene: Number(maxEthylene),
      latestTelemetry: {
        temperature: Number(minTemp) + 2,
        humidity: 87,
        ethylenePpm: 0.9,
        battery: 98,
        connectivity: '4G LTE + GPS',
        timestamp: new Date().toISOString(),
      },
      downtimeLogs: [],
      createdAt: new Date().toISOString(),
    };

    await dataStore.set('shipments', id, shipment);

    // Ensure device exists for cold chain tracking
    const existingDevice = await dataStore.getById('devices', shipment.deviceId);
    if (!existingDevice) {
      await dataStore.set('devices', shipment.deviceId, {
        id: shipment.deviceId,
        name: `Tracker ${shipment.vehicleNumber}`,
        type: 'COLD_CHAIN',
        ownerId: shipment.ownerId,
        driverId: shipment.driverId,
        shipmentId: id,
        status: 'Online',
        battery: 98,
        lastSyncAt: new Date().toISOString(),
      });
    }

    // Initial GPS point
    await dataStore.set('gps_locations', `gps_${uuidv4().slice(0, 8)}`, {
      shipmentId: id,
      lat: startCoords.lat,
      lng: startCoords.lng,
      label: `${startLocation} (Dispatch)`,
      timestamp: new Date().toISOString(),
    });

    await dataStore.add('audit_logs', `audit_${uuidv4().slice(0, 8)}`, {
      actorId: req.user.id || req.user.uid,
      actorRole: req.user.role,
      action: 'SHIPMENT_CREATED',
      targetId: id,
      detail: `Created shipment ${trackingId} for ${produceType} (${startLocation} -> ${destination})`,
      createdAt: new Date().toISOString(),
    });

    return res.status(201).json({ shipment });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

async function getShipment(req, res) {
  try {
    const { id } = req.params;
    const shipment =
      (await dataStore.getById('shipments', id)) ||
      (await dataStore.query('shipments', [['trackingId', '==', id]]))[0];

    if (!shipment) {
      return res.status(404).json({ error: 'Shipment not found.' });
    }

    // Allow public QR traceability view if query ?public=true is passed for non-sensitive traceability summary
    const isPublicQr = req.query.public === 'true';
    if (!isPublicQr && req.user && !isUserAuthorizedForShipment(req.user, shipment)) {
      return res.status(403).json({ error: 'Not authorized to view this shipment.' });
    }

    const telemetryHistory = await dataStore.query('sensor_readings', [['shipmentId', '==', shipment.id]], {
      orderBy: 'timestamp',
      orderDir: 'asc',
      limit: 100,
    });
    const gpsHistory = await dataStore.query('gps_locations', [['shipmentId', '==', shipment.id]], {
      orderBy: 'timestamp',
      orderDir: 'asc',
    });
    const alerts = await dataStore.query('alerts', [['shipmentId', '==', shipment.id]], {
      orderBy: 'createdAt',
      orderDir: 'desc',
    });

    const createdMs = new Date(shipment.createdAt).getTime();
    const durationHours = Math.max(1, Math.round(((Date.now() - createdMs) / 3600000) * 10) / 10);

    return res.json({
      shipment,
      telemetryHistory,
      gpsHistory,
      alerts,
      traceabilitySummary: {
        trackingId: shipment.trackingId,
        produceType: shipment.produceType,
        journeyDurationHours: durationHours,
        totalAlerts: alerts.length,
        downtimeCount: (shipment.downtimeLogs || []).length,
      },
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

async function ingestColdChainReadings(req, res) {
  try {
    const payload = req.body;
    const list = Array.isArray(payload.readings) ? payload.readings : [payload];
    const results = [];

    for (const item of list) {
      const deviceId = item.deviceId || payload.deviceId;
      if (!deviceId) return res.status(400).json({ error: 'deviceId is required.' });

      let device = await dataStore.getById('devices', deviceId);
      if (!device) {
        return res.status(404).json({ error: `Device ${deviceId} not registered.` });
      }

      const shipmentId = item.shipmentId || device.shipmentId;
      const storageUnitId = item.storageUnitId || device.storageUnitId;
      const shipment = shipmentId ? await dataStore.getById('shipments', shipmentId) : null;
      const storageUnit = storageUnitId ? await dataStore.getById('storage_units', storageUnitId) : null;
      const user = device.ownerId ? await dataStore.getById('users', device.ownerId) : null;

      const reading = {
        id: `sr_${uuidv4().slice(0, 8)}`,
        deviceId,
        shipmentId: shipmentId || null,
        storageUnitId: storageUnitId || null,
        module: 'COLD_CHAIN',
        temperature: Number(item.temperature),
        humidity: Number(item.humidity),
        ethylenePpm: Number(item.ethylenePpm ?? 1.0),
        battery: Number(item.battery ?? device.battery ?? 90),
        lat: item.lat !== undefined ? Number(item.lat) : undefined,
        lng: item.lng !== undefined ? Number(item.lng) : undefined,
        connectivity: item.connectivity || '4G LTE + GPS',
        timestamp: item.timestamp || new Date().toISOString(),
      };

      await dataStore.add('sensor_readings', reading.id, reading);

      await dataStore.update('devices', deviceId, {
        status: 'Online',
        battery: reading.battery,
        lastSyncAt: new Date().toISOString(),
        latestReading: reading,
      });

      if (shipment) {
        const nextCoords =
          reading.lat !== undefined && reading.lng !== undefined
            ? { lat: reading.lat, lng: reading.lng }
            : shipment.currentCoords;

        await dataStore.update('shipments', shipment.id, {
          currentCoords: nextCoords,
          latestTelemetry: {
            temperature: reading.temperature,
            humidity: reading.humidity,
            ethylenePpm: reading.ethylenePpm,
            battery: reading.battery,
            connectivity: reading.connectivity,
            timestamp: reading.timestamp,
          },
        });

        if (reading.lat !== undefined && reading.lng !== undefined) {
          await dataStore.add('gps_locations', `gps_${uuidv4().slice(0, 8)}`, {
            shipmentId: shipment.id,
            lat: reading.lat,
            lng: reading.lng,
            label: item.locationLabel || 'Live GPS Telemetry',
            timestamp: reading.timestamp,
          });
        }
      }

      if (storageUnit) {
        await dataStore.update('storage_units', storageUnit.id, {
          temperature: reading.temperature,
          humidity: reading.humidity,
          ethylenePpm: reading.ethylenePpm,
          lastUpdatedAt: reading.timestamp,
        });
      }

      const evaluation = await evaluateColdChainTelemetry({
        device,
        shipment,
        storageUnit,
        reading,
        user,
      });

      if (storageUnit) {
        const worstStatus = Object.values(evaluation.metricStatuses).includes('Critical')
          ? 'Critical'
          : Object.values(evaluation.metricStatuses).includes('Warning')
            ? 'Warning'
            : 'Normal';
        await dataStore.update('storage_units', storageUnit.id, { status: worstStatus });
      }

      results.push({ reading, ...evaluation });
    }

    return res.status(201).json({ ingestedCount: results.length, results });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

async function getShipmentLocations(req, res) {
  try {
    const { id } = req.params;
    const shipment = await dataStore.getById('shipments', id);
    if (!shipment) return res.status(404).json({ error: 'Shipment not found.' });
    if (!isUserAuthorizedForShipment(req.user, shipment)) {
      return res.status(403).json({ error: 'Not authorized to view this shipment route.' });
    }

    const locations = await dataStore.query('gps_locations', [['shipmentId', '==', id]], {
      orderBy: 'timestamp',
      orderDir: 'asc',
    });

    return res.json({
      shipmentId: id,
      status: shipment.status,
      startCoords: shipment.startCoords,
      currentCoords: shipment.currentCoords,
      destCoords: shipment.destCoords,
      locations,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

async function listStorageUnits(req, res) {
  try {
    const all = await dataStore.getAll('storage_units');
    const authorized = all.filter((u) => {
      if (req.user.role === 'Administrator' || req.user.role === 'Storage Owner') return true;
      return u.ownerId === req.user.id || u.ownerId === req.user.uid;
    });
    return res.json({ storageUnits: authorized });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

async function createStorageUnit(req, res) {
  try {
    const { name, crop, deviceId, minTemp, maxTemp, minHumidity, maxHumidity, maxEthylene, capacityTons } = req.body;
    if (!name || !crop) return res.status(400).json({ error: 'Storage unit name and crop are required.' });

    const unit = {
      id: `stor_${uuidv4().slice(0, 6)}`,
      name,
      crop,
      ownerId: req.user.id || req.user.uid,
      deviceId: deviceId || `ESP32-CC-${Math.floor(200 + Math.random() * 799)}`,
      minTemp: Number(minTemp ?? 2),
      maxTemp: Number(maxTemp ?? 8),
      minHumidity: Number(minHumidity ?? 85),
      maxHumidity: Number(maxHumidity ?? 95),
      maxEthylene: Number(maxEthylene ?? 3.5),
      temperature: Number(minTemp ?? 2) + 1.5,
      humidity: Number(minHumidity ?? 85) + 3,
      ethylenePpm: 0.8,
      capacityTons: Number(capacityTons ?? 20),
      occupiedTons: 0,
      status: 'Normal',
      lastUpdatedAt: new Date().toISOString(),
    };

    await dataStore.set('storage_units', unit.id, unit);
    return res.status(201).json({ storageUnit: unit });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

module.exports = {
  listShipments,
  createShipment,
  getShipment,
  ingestColdChainReadings,
  getShipmentLocations,
  listStorageUnits,
  createStorageUnit,
};
