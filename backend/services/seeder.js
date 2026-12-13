const dataStore = require('./dataStore');

function hoursAgoIso(hours) {
  return new Date(Date.now() - hours * 3600 * 1000).toISOString();
}

function minsAgoIso(mins) {
  return new Date(Date.now() - mins * 60 * 1000).toISOString();
}

async function seedDemoData({ force = false } = {}) {
  const existingUsers = await dataStore.getAll('users');
  if (existingUsers.length > 0 && !force) {
    return { seeded: false, message: 'Data already exists.' };
  }

  if (force) {
    dataStore.clearMemoryStore();
  }

  // 1. Users across all 5 RBAC roles
  const users = [
    {
      id: 'user_farmer_1',
      uid: 'user_farmer_1',
      name: 'Ramesh Reddy',
      phone: '+919876543210',
      role: 'Farmer',
      language: 'te',
      state: 'Telangana',
      farmIds: ['farm_1'],
      assignedShipmentIds: ['ship_101'],
      createdAt: hoursAgoIso(720),
    },
    {
      id: 'user_nursery_1',
      uid: 'user_nursery_1',
      name: 'Lakshmi Devi',
      phone: '+919876543211',
      role: 'Nursery Owner',
      language: 'hi',
      state: 'Maharashtra',
      farmIds: ['farm_1', 'farm_2'],
      assignedShipmentIds: ['ship_101'],
      createdAt: hoursAgoIso(600),
    },
    {
      id: 'user_driver_1',
      uid: 'user_driver_1',
      name: 'Suresh Kumar',
      phone: '+919876543212',
      role: 'Driver',
      language: 'te',
      state: 'Telangana',
      farmIds: [],
      assignedShipmentIds: ['ship_101', 'ship_102'],
      createdAt: hoursAgoIso(480),
    },
    {
      id: 'user_storage_1',
      uid: 'user_storage_1',
      name: 'Harpreet Singh',
      phone: '+919876543213',
      role: 'Storage Owner',
      language: 'pa',
      state: 'Punjab',
      farmIds: ['farm_1'],
      assignedShipmentIds: ['ship_101', 'ship_102'],
      createdAt: hoursAgoIso(400),
    },
    {
      id: 'user_admin_1',
      uid: 'user_admin_1',
      name: 'AgriSmart Admin',
      phone: '+919876543200',
      role: 'Administrator',
      language: 'en',
      state: 'Telangana',
      farmIds: ['farm_1', 'farm_2'],
      assignedShipmentIds: ['ship_101', 'ship_102'],
      createdAt: hoursAgoIso(900),
    },
  ];
  for (const u of users) await dataStore.set('users', u.id, u);

  // 2. Farms
  const farms = [
    {
      id: 'farm_1',
      name: 'Sri Venkateswara Polyhouse & Farm',
      ownerId: 'user_farmer_1',
      location: 'Siddipet, Telangana',
      coordinates: { lat: 18.1019, lng: 78.8521 },
      acres: 4.5,
      createdAt: hoursAgoIso(700),
    },
    {
      id: 'farm_2',
      name: 'Sahyadri Hi-Tech Nursery',
      ownerId: 'user_nursery_1',
      location: 'Nashik, Maharashtra',
      coordinates: { lat: 19.9975, lng: 73.7898 },
      acres: 3.0,
      createdAt: hoursAgoIso(550),
    },
  ];
  for (const f of farms) await dataStore.set('farms', f.id, f);

  // 3. Devices (ESP32 Greenhouse & Cold Chain)
  const devices = [
    {
      id: 'ESP32-GH-001',
      name: 'Main Polyhouse Controller',
      type: 'GREENHOUSE',
      ownerId: 'user_farmer_1',
      farmId: 'farm_1',
      greenhouseId: 'gh_1',
      status: 'Online',
      battery: 94,
      signalStrength: -62,
      firmwareVersion: 'v2.4.1',
      lastSyncAt: minsAgoIso(2),
      actuators: {
        exhaustFan: 'OFF',
        waterPump: 'ON',
        growLight: 'OFF',
      },
      latestReading: {
        temperature: 28.5,
        humidity: 65,
        lightIntensity: 850,
        soilMoisture: 48,
        timestamp: minsAgoIso(2),
      },
    },
    {
      id: 'ESP32-GH-002',
      name: 'Rose Zone Sensor Node',
      type: 'GREENHOUSE',
      ownerId: 'user_nursery_1',
      farmId: 'farm_2',
      greenhouseId: 'gh_2',
      status: 'Online',
      battery: 88,
      signalStrength: -68,
      firmwareVersion: 'v2.4.1',
      lastSyncAt: minsAgoIso(4),
      actuators: { exhaustFan: 'ON', waterPump: 'OFF', growLight: 'ON' },
      latestReading: {
        temperature: 26.2,
        humidity: 72,
        lightIntensity: 1150,
        soilMoisture: 56,
        timestamp: minsAgoIso(4),
      },
    },
    {
      id: 'ESP32-CC-101',
      name: 'Reefer Truck AP-09-TR-4421 Tracker',
      type: 'COLD_CHAIN',
      ownerId: 'user_farmer_1',
      driverId: 'user_driver_1',
      shipmentId: 'ship_101',
      status: 'Online',
      battery: 82,
      connectivity: '4G LTE + GPS',
      lastSyncAt: minsAgoIso(3),
      latestReading: {
        temperature: 4.2,
        humidity: 88,
        ethylenePpm: 1.8,
        lat: 16.5062,
        lng: 80.6480,
        battery: 82,
        timestamp: minsAgoIso(3),
      },
    },
    {
      id: 'ESP32-CC-102',
      name: 'Cold Room A Sensor Node',
      type: 'COLD_STORAGE',
      ownerId: 'user_storage_1',
      storageUnitId: 'stor_1',
      status: 'Online',
      battery: 99,
      connectivity: 'Wi-Fi + LoRa Fallback',
      lastSyncAt: minsAgoIso(1),
      latestReading: {
        temperature: 10.5,
        humidity: 86,
        ethylenePpm: 1.2,
        battery: 99,
        timestamp: minsAgoIso(1),
      },
    },
  ];
  for (const d of devices) await dataStore.set('devices', d.id, d);

  // 4. Crop Recipes
  const cropRecipes = [
    {
      id: 'recipe_tomato_veg',
      name: 'Tomato – Vegetative & Fruiting',
      crop: 'Tomato',
      growthStage: 'Flowering',
      minTemp: 18,
      maxTemp: 30,
      minHumidity: 55,
      maxHumidity: 80,
      minLight: 500,
      maxLight: 2400,
      minSoilMoisture: 45,
      maxSoilMoisture: 75,
      autoControl: true,
    },
    {
      id: 'recipe_rose_flower',
      name: 'Dutch Rose – Flowering',
      crop: 'Rose',
      growthStage: 'Flowering',
      minTemp: 16,
      maxTemp: 28,
      minHumidity: 60,
      maxHumidity: 80,
      minLight: 700,
      maxLight: 2600,
      minSoilMoisture: 50,
      maxSoilMoisture: 75,
      autoControl: true,
    },
    {
      id: 'recipe_chilli_seed',
      name: 'Guntur Chilli – Seedling',
      crop: 'Chilli',
      growthStage: 'Seedling',
      minTemp: 20,
      maxTemp: 32,
      minHumidity: 50,
      maxHumidity: 75,
      minLight: 450,
      maxLight: 2000,
      minSoilMoisture: 45,
      maxSoilMoisture: 70,
      autoControl: true,
    },
    {
      id: 'recipe_leafy_veg',
      name: 'Spinach & Coriander – Vegetative',
      crop: 'Leafy Greens',
      growthStage: 'Vegetative',
      minTemp: 15,
      maxTemp: 26,
      minHumidity: 60,
      maxHumidity: 85,
      minLight: 400,
      maxLight: 1800,
      minSoilMoisture: 55,
      maxSoilMoisture: 80,
      autoControl: true,
    },
  ];
  for (const r of cropRecipes) await dataStore.set('crop_recipes', r.id, r);

  // 5. Greenhouses
  const greenhouses = [
    {
      id: 'gh_1',
      name: 'Greenhouse Block A (Tomato)',
      farmId: 'farm_1',
      ownerId: 'user_farmer_1',
      deviceId: 'ESP32-GH-001',
      recipeId: 'recipe_tomato_veg',
      areaSqFt: 4500,
      status: 'Online',
    },
    {
      id: 'gh_2',
      name: 'Nursery Block B (Rose)',
      farmId: 'farm_2',
      ownerId: 'user_nursery_1',
      deviceId: 'ESP32-GH-002',
      recipeId: 'recipe_rose_flower',
      areaSqFt: 3200,
      status: 'Online',
    },
  ];
  for (const g of greenhouses) await dataStore.set('greenhouses', g.id, g);

  // 6. Nursery Zones (4 distinct growing zones)
  const nurseryZones = [
    {
      id: 'zone_1',
      name: 'Zone 1: Rose',
      crop: 'Rose',
      growthStage: 'Flowering',
      farmId: 'farm_2',
      ownerId: 'user_nursery_1',
      deviceId: 'ESP32-GH-002',
      recipeId: 'recipe_rose_flower',
      temperature: 26.2,
      humidity: 72,
      soilMoisture: 56,
      lightIntensity: 1150,
      status: 'Normal',
    },
    {
      id: 'zone_2',
      name: 'Zone 2: Tomato Seedlings',
      crop: 'Tomato',
      growthStage: 'Seedling',
      farmId: 'farm_1',
      ownerId: 'user_farmer_1',
      deviceId: 'ESP32-GH-001',
      recipeId: 'recipe_tomato_veg',
      temperature: 28.5,
      humidity: 65,
      soilMoisture: 48,
      lightIntensity: 850,
      status: 'Normal',
    },
    {
      id: 'zone_3',
      name: 'Zone 3: Chilli Seedlings',
      crop: 'Chilli',
      growthStage: 'Seedling',
      farmId: 'farm_2',
      ownerId: 'user_nursery_1',
      deviceId: 'ESP32-GH-003',
      recipeId: 'recipe_chilli_seed',
      temperature: 31.4,
      humidity: 58,
      soilMoisture: 41,
      lightIntensity: 920,
      status: 'Warning',
    },
    {
      id: 'zone_4',
      name: 'Zone 4: Indoor Plants',
      crop: 'Leafy Greens',
      growthStage: 'Vegetative',
      farmId: 'farm_2',
      ownerId: 'user_nursery_1',
      deviceId: 'ESP32-GH-004',
      recipeId: 'recipe_leafy_veg',
      temperature: 24.0,
      humidity: 74,
      soilMoisture: 64,
      lightIntensity: 620,
      status: 'Normal',
    },
  ];
  for (const z of nurseryZones) await dataStore.set('nursery_zones', z.id, z);

  // 7. Historical Sensor Readings (24-hour trend for Greenhouse & Cold Chain)
  const ghHistoryPoints = [
    { h: 12, temp: 24.1, hum: 74, light: 210, soil: 56 },
    { h: 10, temp: 25.4, hum: 71, light: 480, soil: 54 },
    { h: 8, temp: 27.0, hum: 68, light: 760, soil: 51 },
    { h: 6, temp: 29.8, hum: 62, light: 1120, soil: 46 },
    { h: 4, temp: 31.2, hum: 58, light: 1340, soil: 43 },
    { h: 2, temp: 29.4, hum: 63, light: 980, soil: 45 },
    { h: 0.05, temp: 28.5, hum: 65, light: 850, soil: 48 },
  ];

  for (let i = 0; i < ghHistoryPoints.length; i++) {
    const p = ghHistoryPoints[i];
    const id = `sr_gh1_${i}`;
    await dataStore.set('sensor_readings', id, {
      id,
      deviceId: 'ESP32-GH-001',
      module: 'GREENHOUSE',
      temperature: p.temp,
      humidity: p.hum,
      lightIntensity: p.light,
      soilMoisture: p.soil,
      timestamp: hoursAgoIso(p.h),
    });
  }

  // Cold Chain telemetry history for ship_101
  const ccHistoryPoints = [
    { h: 10, temp: 3.8, hum: 89, eth: 0.9, bat: 96 },
    { h: 8, temp: 4.0, hum: 88, eth: 1.1, bat: 93 },
    { h: 6, temp: 4.6, hum: 87, eth: 1.4, bat: 90 },
    { h: 4, temp: 5.4, hum: 85, eth: 1.9, bat: 87 },
    { h: 2, temp: 4.5, hum: 88, eth: 1.7, bat: 84 },
    { h: 0.05, temp: 4.2, hum: 88, eth: 1.8, bat: 82 },
  ];

  for (let i = 0; i < ccHistoryPoints.length; i++) {
    const p = ccHistoryPoints[i];
    const id = `sr_cc101_${i}`;
    await dataStore.set('sensor_readings', id, {
      id,
      deviceId: 'ESP32-CC-101',
      shipmentId: 'ship_101',
      module: 'COLD_CHAIN',
      temperature: p.temp,
      humidity: p.hum,
      ethylenePpm: p.eth,
      battery: p.bat,
      timestamp: hoursAgoIso(p.h),
    });
  }

  // 8. Shipments
  const shipments = [
    {
      id: 'ship_101',
      trackingId: 'AGRI-TRK-2026-101',
      farmerName: 'Ramesh Reddy',
      ownerId: 'user_farmer_1',
      driverId: 'user_driver_1',
      mobileNumber: '+919876543210',
      produceType: 'Organic Tomatoes (Arka Rakshak)',
      quantity: '2,400 kg',
      startLocation: 'Siddipet, Telangana',
      startCoords: { lat: 18.1019, lng: 78.8521 },
      destination: 'Koyambedu Market, Chennai',
      destCoords: { lat: 13.0694, lng: 80.1948 },
      currentCoords: { lat: 16.5062, lng: 80.6480 },
      vehicleNumber: 'TS-09-TR-4421',
      deviceId: 'ESP32-CC-101',
      expectedDeliveryDate: new Date(Date.now() + 8 * 3600 * 1000).toISOString().slice(0, 10),
      status: 'In Transit',
      minTemp: 2,
      maxTemp: 8,
      minHumidity: 82,
      maxHumidity: 94,
      maxEthylene: 3.5,
      latestTelemetry: {
        temperature: 4.2,
        humidity: 88,
        ethylenePpm: 1.8,
        battery: 82,
        connectivity: '4G LTE + GPS',
        timestamp: minsAgoIso(3),
      },
      downtimeLogs: [
        {
          start: hoursAgoIso(5),
          end: hoursAgoIso(4.8),
          durationMinutes: 12,
          reason: 'Rural highway cellular shadow zone (buffered locally on ESP32 SD)',
        },
      ],
      createdAt: hoursAgoIso(11),
    },
    {
      id: 'ship_102',
      trackingId: 'AGRI-TRK-2026-102',
      farmerName: 'Lakshmi Devi',
      ownerId: 'user_nursery_1',
      driverId: 'user_driver_1',
      mobileNumber: '+919876543211',
      produceType: 'Alphonso Mangoes',
      quantity: '1,800 kg',
      startLocation: 'Nashik, Maharashtra',
      startCoords: { lat: 19.9975, lng: 73.7898 },
      destination: 'APMC Vashi, Navi Mumbai',
      destCoords: { lat: 19.0760, lng: 72.9986 },
      currentCoords: { lat: 19.4500, lng: 73.3200 },
      vehicleNumber: 'MH-15-CC-8812',
      deviceId: 'ESP32-CC-103',
      expectedDeliveryDate: new Date(Date.now() + 5 * 3600 * 1000).toISOString().slice(0, 10),
      status: 'In Transit',
      minTemp: 10,
      maxTemp: 14,
      minHumidity: 85,
      maxHumidity: 92,
      maxEthylene: 5.0,
      latestTelemetry: {
        temperature: 12.1,
        humidity: 89,
        ethylenePpm: 2.3,
        battery: 91,
        connectivity: '4G LTE + GPS',
        timestamp: minsAgoIso(6),
      },
      downtimeLogs: [],
      createdAt: hoursAgoIso(4),
    },
  ];
  for (const s of shipments) await dataStore.set('shipments', s.id, s);

  // 9. GPS Locations (Polyline route for ship_101: Siddipet -> Suryapet -> Vijayawada)
  const gpsPoints = [
    { id: 'gps_1', shipmentId: 'ship_101', lat: 18.1019, lng: 78.8521, label: 'Siddipet Farm Dispatch', timestamp: hoursAgoIso(10) },
    { id: 'gps_2', shipmentId: 'ship_101', lat: 17.5500, lng: 79.1500, label: 'Jangaon Checkpost', timestamp: hoursAgoIso(8) },
    { id: 'gps_3', shipmentId: 'ship_101', lat: 17.1314, lng: 79.6236, label: 'Suryapet Highway Hub', timestamp: hoursAgoIso(5) },
    { id: 'gps_4', shipmentId: 'ship_101', lat: 16.7500, lng: 80.1200, label: 'Nandigama Corridor', timestamp: hoursAgoIso(2.5) },
    { id: 'gps_5', shipmentId: 'ship_101', lat: 16.5062, lng: 80.6480, label: 'Vijayawada Bypass (Live)', timestamp: minsAgoIso(3) },
    { id: 'gps_6', shipmentId: 'ship_102', lat: 19.9975, lng: 73.7898, label: 'Nashik Packhouse', timestamp: hoursAgoIso(4) },
    { id: 'gps_7', shipmentId: 'ship_102', lat: 19.4500, lng: 73.3200, label: 'Kasara Ghat (Live)', timestamp: minsAgoIso(6) },
  ];
  for (const g of gpsPoints) await dataStore.set('gps_locations', g.id, g);

  // 10. Cold Storage Units (Rooms A-D)
  const storageUnits = [
    {
      id: 'stor_1',
      name: 'Storage Room A – Tomatoes',
      crop: 'Tomatoes',
      ownerId: 'user_storage_1',
      deviceId: 'ESP32-CC-102',
      minTemp: 10,
      maxTemp: 13,
      minHumidity: 85,
      maxHumidity: 92,
      maxEthylene: 3.0,
      temperature: 10.5,
      humidity: 86,
      ethylenePpm: 1.2,
      capacityTons: 25,
      occupiedTons: 18,
      status: 'Normal',
      lastUpdatedAt: minsAgoIso(1),
    },
    {
      id: 'stor_2',
      name: 'Storage Room B – Apples',
      crop: 'Apples',
      ownerId: 'user_storage_1',
      deviceId: 'ESP32-CC-104',
      minTemp: 0,
      maxTemp: 4,
      minHumidity: 90,
      maxHumidity: 95,
      maxEthylene: 4.5,
      temperature: 2.1,
      humidity: 92,
      ethylenePpm: 2.4,
      capacityTons: 40,
      occupiedTons: 32,
      status: 'Normal',
      lastUpdatedAt: minsAgoIso(3),
    },
    {
      id: 'stor_3',
      name: 'Storage Room C – Bananas',
      crop: 'Bananas',
      ownerId: 'user_storage_1',
      deviceId: 'ESP32-CC-105',
      minTemp: 13,
      maxTemp: 15,
      minHumidity: 85,
      maxHumidity: 95,
      maxEthylene: 5.0,
      temperature: 14.8,
      humidity: 89,
      ethylenePpm: 4.8,
      capacityTons: 30,
      occupiedTons: 24,
      status: 'Warning',
      lastUpdatedAt: minsAgoIso(2),
    },
    {
      id: 'stor_4',
      name: 'Storage Room D – Leafy Vegetables',
      crop: 'Leafy Vegetables',
      ownerId: 'user_storage_1',
      deviceId: 'ESP32-CC-106',
      minTemp: 1,
      maxTemp: 4,
      minHumidity: 92,
      maxHumidity: 98,
      maxEthylene: 1.5,
      temperature: 2.8,
      humidity: 95,
      ethylenePpm: 0.6,
      capacityTons: 15,
      occupiedTons: 11,
      status: 'Normal',
      lastUpdatedAt: minsAgoIso(2),
    },
  ];
  for (const st of storageUnits) await dataStore.set('storage_units', st.id, st);

  // 11. Device Commands (Separated from sensor_readings!)
  const commands = [
    {
      id: 'cmd_seed_1',
      deviceId: 'ESP32-GH-001',
      actuator: 'waterPump',
      desiredState: 'ON',
      status: 'CONFIRMED',
      source: 'FARMER_APP',
      issuedBy: 'user_farmer_1',
      createdAt: minsAgoIso(25),
      ackedAt: minsAgoIso(24),
    },
    {
      id: 'cmd_seed_2',
      deviceId: 'ESP32-GH-001',
      actuator: 'exhaustFan',
      desiredState: 'OFF',
      status: 'CONFIRMED',
      source: 'AUTO_CLIMATE_ENGINE',
      issuedBy: 'system',
      createdAt: hoursAgoIso(1.5),
      ackedAt: hoursAgoIso(1.5),
    },
  ];
  for (const c of commands) await dataStore.set('device_commands', c.id, c);

  // 12. Alerts
  const alerts = [
    {
      id: 'alt_seed_1',
      deviceId: 'ESP32-GH-001',
      greenhouseId: 'gh_1',
      userId: 'user_farmer_1',
      zoneName: 'Greenhouse Block A (Tomato)',
      metric: 'temperature',
      value: 31.2,
      unit: '°C',
      severity: 'Critical',
      isRecovery: false,
      acknowledged: false,
      title: 'Critical: Greenhouse Temperature Exceeded 30°C',
      message: 'Critical: Greenhouse temperature exceeded 30°C (recorded 31.2°C). Exhaust fan activated automatically.',
      automatedAction: 'Exhaust fan activated automatically.',
      channels: ['SMS', 'Voice Call', 'App Notification', 'Local Buzzer'],
      createdAt: hoursAgoIso(4),
    },
    {
      id: 'alt_seed_2',
      deviceId: 'ESP32-CC-105',
      storageUnitId: 'stor_3',
      userId: 'user_storage_1',
      zoneName: 'Storage Room C – Bananas',
      metric: 'ethylenePpm',
      value: 4.8,
      unit: 'ppm',
      severity: 'Warning',
      isRecovery: false,
      acknowledged: false,
      title: 'Warning: Elevated Ethylene Gas (Ripening Risk)',
      message: 'Warning: Storage Room C ethylene level reached 4.8 ppm (threshold 5.0 ppm). Ventilation boost recommended.',
      automatedAction: 'Operator notified via SMS & App Notification.',
      channels: ['SMS', 'App Notification'],
      createdAt: minsAgoIso(35),
    },
    {
      id: 'alt_seed_3',
      deviceId: 'ESP32-GH-001',
      greenhouseId: 'gh_1',
      userId: 'user_farmer_1',
      zoneName: 'Greenhouse Block A (Tomato)',
      metric: 'temperature',
      value: 28.5,
      unit: '°C',
      severity: 'Normal',
      isRecovery: true,
      acknowledged: true,
      title: 'Auto-Recovery: Temperature Returned to Normal',
      message: 'Auto-Recovery: Greenhouse Block A temperature stabilized at 28.5°C within crop recipe range.',
      automatedAction: 'Exhaust fan cycled down after hysteresis stabilization.',
      channels: ['App Notification', 'SMS'],
      createdAt: hoursAgoIso(2),
    },
    {
      id: 'alt_seed_4',
      deviceId: 'ESP32-CC-101',
      shipmentId: 'ship_101',
      userId: 'user_farmer_1',
      zoneName: 'Shipment AGRI-TRK-2026-101',
      metric: 'connectivity',
      value: 0,
      unit: '',
      severity: 'Offline',
      isRecovery: false,
      acknowledged: true,
      title: 'Temporary Network Dropout (Buffered Offline)',
      message: 'Device ESP32-CC-101 lost cellular signal for 12 minutes near Suryapet. Telemetry buffered locally and synced.',
      automatedAction: 'Offline SD buffer synced upon 4G reconnection.',
      channels: ['App Notification'],
      createdAt: hoursAgoIso(4.8),
    },
  ];
  for (const a of alerts) await dataStore.set('alerts', a.id, a);

  // 13. Notification Logs
  const notificationLogs = [
    {
      id: 'nlog_seed_1',
      alertId: 'alt_seed_1',
      deviceId: 'ESP32-GH-001',
      userId: 'user_farmer_1',
      recipientPhone: '+919876543210',
      channel: 'SMS',
      provider: 'AgriSmart Mock Gateway',
      status: 'DELIVERED_MOCK',
      detail: 'SMS delivered in Telugu (te)',
      message: alerts[0].message,
      createdAt: hoursAgoIso(4),
    },
    {
      id: 'nlog_seed_2',
      alertId: 'alt_seed_1',
      deviceId: 'ESP32-GH-001',
      userId: 'user_farmer_1',
      recipientPhone: '+919876543210',
      channel: 'Voice Call',
      provider: 'AgriSmart Mock Gateway',
      status: 'DELIVERED_MOCK',
      detail: 'Automated IVR voice alert played',
      message: alerts[0].message,
      createdAt: hoursAgoIso(4),
    },
    {
      id: 'nlog_seed_3',
      alertId: 'alt_seed_1',
      deviceId: 'ESP32-GH-001',
      userId: 'user_farmer_1',
      recipientPhone: '+919876543210',
      channel: 'Local Buzzer',
      provider: 'ESP32 On-Device Buzzer',
      status: 'TRIGGERED',
      detail: 'Buzzer sounded for 15s',
      message: alerts[0].message,
      createdAt: hoursAgoIso(4),
    },
  ];
  for (const n of notificationLogs) await dataStore.set('notification_logs', n.id, n);

  // 14. Audit Logs
  const auditLogs = [
    {
      id: 'audit_seed_1',
      actorId: 'user_farmer_1',
      actorRole: 'Farmer',
      action: 'DEVICE_COMMAND_ISSUED',
      targetId: 'ESP32-GH-001',
      detail: 'Turned ON waterPump manually from dashboard',
      createdAt: minsAgoIso(25),
    },
    {
      id: 'audit_seed_2',
      actorId: 'system',
      actorRole: 'System',
      action: 'AUTO_CLIMATE_ACTION',
      targetId: 'ESP32-GH-001',
      detail: 'Activated exhaustFan due to Critical temperature (31.2°C)',
      createdAt: hoursAgoIso(4),
    },
  ];
  for (const au of auditLogs) await dataStore.set('audit_logs', au.id, au);

  return { seeded: true, message: 'Demo agricultural IoT dataset seeded successfully.' };
}

module.exports = { seedDemoData };
