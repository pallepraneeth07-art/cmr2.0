// In-browser fallback data store when backend API is offline (e.g. static Vercel preview)
const now = Date.now();
const hrsAgo = (h) => new Date(now - h * 3600000).toISOString();
const minsAgo = (m) => new Date(now - m * 60000).toISOString();

const state = {
  devices: [
    {
      id: 'ESP32-GH-001',
      name: 'Main Polyhouse Controller',
      type: 'GREENHOUSE',
      status: 'Online',
      battery: 94,
      lastSyncAt: minsAgo(2),
      actuators: { exhaustFan: 'OFF', waterPump: 'ON', growLight: 'OFF' },
      latestReading: {
        temperature: 28.5,
        humidity: 65,
        lightIntensity: 850,
        soilMoisture: 48,
        timestamp: minsAgo(2),
      },
    },
  ],
  greenhouses: [
    {
      id: 'gh_1',
      name: 'Greenhouse Block A (Tomato)',
      deviceId: 'ESP32-GH-001',
      recipeId: 'recipe_tomato_veg',
      status: 'Online',
    },
  ],
  recipe: {
    id: 'recipe_tomato_veg',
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
  readings: [
    { id: 'r1', deviceId: 'ESP32-GH-001', temperature: 24.1, humidity: 74, lightIntensity: 210, soilMoisture: 56, timestamp: hrsAgo(12) },
    { id: 'r2', deviceId: 'ESP32-GH-001', temperature: 26.8, humidity: 69, lightIntensity: 680, soilMoisture: 52, timestamp: hrsAgo(8) },
    { id: 'r3', deviceId: 'ESP32-GH-001', temperature: 31.2, humidity: 58, lightIntensity: 1340, soilMoisture: 43, timestamp: hrsAgo(4) },
    { id: 'r4', deviceId: 'ESP32-GH-001', temperature: 29.1, humidity: 63, lightIntensity: 940, soilMoisture: 46, timestamp: hrsAgo(2) },
    { id: 'r5', deviceId: 'ESP32-GH-001', temperature: 28.5, humidity: 65, lightIntensity: 850, soilMoisture: 48, timestamp: minsAgo(2) },
  ],
  commands: [
    { id: 'cmd_1', deviceId: 'ESP32-GH-001', actuator: 'waterPump', desiredState: 'ON', status: 'CONFIRMED', createdAt: minsAgo(20) },
  ],
  nurseryZones: [
    { id: 'zone_1', name: 'Zone 1: Rose', crop: 'Rose', growthStage: 'Flowering', deviceId: 'ESP32-GH-002', temperature: 26.2, humidity: 72, soilMoisture: 56, lightIntensity: 1150, status: 'Normal' },
    { id: 'zone_2', name: 'Zone 2: Tomato Seedlings', crop: 'Tomato', growthStage: 'Seedling', deviceId: 'ESP32-GH-001', temperature: 28.5, humidity: 65, soilMoisture: 48, lightIntensity: 850, status: 'Normal' },
    { id: 'zone_3', name: 'Zone 3: Chilli Seedlings', crop: 'Chilli', growthStage: 'Seedling', deviceId: 'ESP32-GH-003', temperature: 31.4, humidity: 58, soilMoisture: 41, lightIntensity: 920, status: 'Warning' },
    { id: 'zone_4', name: 'Zone 4: Indoor Plants', crop: 'Leafy Greens', growthStage: 'Vegetative', deviceId: 'ESP32-GH-004', temperature: 24.0, humidity: 74, soilMoisture: 64, lightIntensity: 620, status: 'Normal' },
  ],
  shipments: [
    {
      id: 'ship_101',
      trackingId: 'AGRI-TRK-2026-101',
      farmerName: 'Ramesh Reddy',
      mobileNumber: '+919876543210',
      produceType: 'Organic Tomatoes (Arka Rakshak)',
      quantity: '2,400 kg',
      startLocation: 'Siddipet, Telangana',
      startCoords: { lat: 18.1019, lng: 78.8521 },
      destination: 'Koyambedu Market, Chennai',
      destCoords: { lat: 13.0694, lng: 80.1948 },
      currentCoords: { lat: 16.5062, lng: 80.648 },
      vehicleNumber: 'TS-09-TR-4421',
      deviceId: 'ESP32-CC-101',
      expectedDeliveryDate: new Date(now + 8 * 3600000).toISOString().slice(0, 10),
      status: 'In Transit',
      minTemp: 2,
      maxTemp: 8,
      maxEthylene: 3.5,
      latestTelemetry: { temperature: 4.2, humidity: 88, ethylenePpm: 1.8, battery: 82, connectivity: '4G LTE + GPS', timestamp: minsAgo(3) },
      downtimeLogs: [{ start: hrsAgo(5), end: hrsAgo(4.8), durationMinutes: 12, reason: 'Highway signal shadow (buffered on SD)' }],
      createdAt: hrsAgo(11),
    },
  ],
  gpsLocations: [
    { id: 'g1', shipmentId: 'ship_101', lat: 18.1019, lng: 78.8521, label: 'Siddipet Dispatch', timestamp: hrsAgo(10) },
    { id: 'g2', shipmentId: 'ship_101', lat: 17.1314, lng: 79.6236, label: 'Suryapet Hub', timestamp: hrsAgo(5) },
    { id: 'g3', shipmentId: 'ship_101', lat: 16.5062, lng: 80.648, label: 'Vijayawada Bypass', timestamp: minsAgo(3) },
  ],
  storageUnits: [
    { id: 'stor_1', name: 'Storage Room A – Tomatoes', crop: 'Tomatoes', deviceId: 'ESP32-CC-102', minTemp: 10, maxTemp: 13, minHumidity: 85, maxHumidity: 92, maxEthylene: 3.0, temperature: 10.5, humidity: 86, ethylenePpm: 1.2, status: 'Normal', lastUpdatedAt: minsAgo(1) },
    { id: 'stor_2', name: 'Storage Room B – Apples', crop: 'Apples', deviceId: 'ESP32-CC-104', minTemp: 0, maxTemp: 4, minHumidity: 90, maxHumidity: 95, maxEthylene: 4.5, temperature: 2.1, humidity: 92, ethylenePpm: 2.4, status: 'Normal', lastUpdatedAt: minsAgo(3) },
    { id: 'stor_3', name: 'Storage Room C – Bananas', crop: 'Bananas', deviceId: 'ESP32-CC-105', minTemp: 13, maxTemp: 15, minHumidity: 85, maxHumidity: 95, maxEthylene: 5.0, temperature: 14.8, humidity: 89, ethylenePpm: 4.8, status: 'Warning', lastUpdatedAt: minsAgo(2) },
    { id: 'stor_4', name: 'Storage Room D – Leafy Vegetables', crop: 'Leafy Vegetables', deviceId: 'ESP32-CC-106', minTemp: 1, maxTemp: 4, minHumidity: 92, maxHumidity: 98, maxEthylene: 1.5, temperature: 2.8, humidity: 95, ethylenePpm: 0.6, status: 'Normal', lastUpdatedAt: minsAgo(2) },
  ],
  alerts: [
    {
      id: 'alt_1',
      deviceId: 'ESP32-GH-001',
      shipmentId: 'ship_101',
      zoneName: 'Greenhouse Block A (Tomato)',
      severity: 'Critical',
      acknowledged: false,
      title: 'Critical: Greenhouse Temperature Exceeded 30°C',
      message: 'Critical: Greenhouse temperature exceeded 30°C (31.2°C). Exhaust fan activated automatically.',
      automatedAction: 'Exhaust fan activated automatically.',
      channels: ['SMS', 'Voice Call', 'App Notification', 'Local Buzzer'],
      createdAt: hrsAgo(4),
    },
    {
      id: 'alt_2',
      deviceId: 'ESP32-CC-105',
      zoneName: 'Storage Room C – Bananas',
      severity: 'Warning',
      acknowledged: false,
      title: 'Warning: Elevated Ethylene Gas (4.8 ppm)',
      message: 'Warning: Storage Room C ethylene level reached 4.8 ppm. Ventilation boost recommended.',
      automatedAction: 'Operator notified via SMS & App Notification.',
      channels: ['SMS', 'App Notification'],
      createdAt: minsAgo(35),
    },
    {
      id: 'alt_3',
      deviceId: 'ESP32-GH-001',
      zoneName: 'Greenhouse Block A (Tomato)',
      severity: 'Normal',
      acknowledged: true,
      title: 'Auto-Recovery: Temperature Returned to Normal',
      message: 'Auto-Recovery: Greenhouse temperature stabilized at 28.5°C.',
      automatedAction: 'System returned to normal monitoring band.',
      channels: ['App Notification'],
      createdAt: hrsAgo(2),
    },
  ],
  notificationLogs: [
    { id: 'n1', channel: 'SMS', recipientPhone: '+919876543210', status: 'DELIVERED_MOCK', message: 'Critical: Greenhouse temperature exceeded 30°C.', createdAt: hrsAgo(4) },
  ],
  auditLogs: [
    { id: 'au1', actorRole: 'Farmer', action: 'DEVICE_COMMAND_QUEUED', targetId: 'ESP32-GH-001', detail: 'Turned ON waterPump', createdAt: minsAgo(20) },
  ],
};

export async function localDemoFallback(path, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const body = options.body ? JSON.parse(options.body) : {};
  const cleanPath = path.split('?')[0];

  if (cleanPath === '/health') return { status: 'ok', demoFallback: true };
  if (cleanPath === '/api/auth/login' || cleanPath === '/api/auth/register') {
    const role = body.role || 'Farmer';
    const user = {
      id: `user_${role.toLowerCase().replace(/\s+/g, '_')}_demo`,
      name: body.name || `Demo ${role}`,
      phone: body.phone || '+919876543210',
      role,
      language: body.language || 'en',
    };
    return { user, token: 'demo.offline.token' };
  }
  if (cleanPath === '/api/auth/otp/request') return { sent: true, demoHint: 'Use 123456' };
  if (cleanPath === '/api/auth/otp/verify') return { verified: body.otp === '123456' };
  if (cleanPath === '/api/devices') {
    if (method === 'POST') {
      const dev = { id: body.deviceId, name: body.name || body.deviceId, type: body.type || 'GREENHOUSE', status: 'Online', actuators: { exhaustFan: 'OFF', waterPump: 'OFF', growLight: 'OFF' } };
      state.devices.push(dev);
      return { device: dev };
    }
    return { devices: state.devices };
  }
  if (cleanPath.match(/^\/api\/devices\/[^/]+\/commands$/) && method === 'POST') {
    const deviceId = cleanPath.split('/')[3];
    const cmd = { id: `cmd_${Date.now()}`, deviceId, actuator: body.actuator, desiredState: body.desiredState, status: 'PENDING_ACK', createdAt: new Date().toISOString() };
    state.commands.unshift(cmd);
    setTimeout(() => {
      cmd.status = 'CONFIRMED';
      const dev = state.devices.find((d) => d.id === deviceId);
      if (dev) dev.actuators[body.actuator] = body.desiredState;
    }, 1200);
    return { command: cmd };
  }
  if (cleanPath === '/api/greenhouses') {
    return { greenhouses: state.greenhouses.map((g) => ({ ...g, device: state.devices[0], recipe: state.recipe })), recipes: [state.recipe] };
  }
  if (cleanPath.startsWith('/api/greenhouse/') && method === 'GET') {
    return { greenhouse: state.greenhouses[0], device: state.devices[0], recipe: state.recipe, readings: state.readings, commands: state.commands };
  }
  if (cleanPath === '/api/greenhouse/readings' && method === 'POST') {
    const r = { id: `r_${Date.now()}`, ...body, timestamp: new Date().toISOString() };
    state.readings.push(r);
    state.devices[0].latestReading = r;
    if (Number(r.temperature) > state.recipe.maxTemp) {
      state.devices[0].actuators.exhaustFan = 'ON';
      state.alerts.unshift({
        id: `alt_${Date.now()}`,
        deviceId: r.deviceId || 'ESP32-GH-001',
        zoneName: 'Greenhouse Block A (Tomato)',
        severity: 'Critical',
        acknowledged: false,
        title: `Critical: Temperature Exceeded ${state.recipe.maxTemp}°C`,
        message: `Critical: Temperature reached ${r.temperature}°C. Exhaust fan activated automatically.`,
        automatedAction: 'Exhaust fan activated automatically.',
        channels: ['SMS', 'Voice Call', 'App Notification', 'Local Buzzer'],
        createdAt: new Date().toISOString(),
      });
    }
    return { ingestedCount: 1 };
  }
  if (cleanPath.match(/^\/api\/greenhouse\/[^/]+\/recipe$/) && method === 'PUT') {
    state.recipe = { ...state.recipe, ...body };
    return { recipe: state.recipe };
  }
  if (cleanPath === '/api/nursery/zones') {
    if (method === 'POST') {
      const z = { id: `zone_${Date.now()}`, ...body, temperature: 27, humidity: 68, soilMoisture: 52, lightIntensity: 900, status: 'Normal' };
      state.nurseryZones.push(z);
      return { zone: z };
    }
    return { zones: state.nurseryZones };
  }
  if (cleanPath === '/api/shipments') {
    if (method === 'POST') {
      const ship = {
        id: body.shipmentId || `ship_${Date.now()}`,
        trackingId: `AGRI-TRK-2026-${Math.floor(1000 + Math.random() * 8999)}`,
        ...body,
        startCoords: { lat: 17.385, lng: 78.4867 },
        destCoords: { lat: 12.9716, lng: 77.5946 },
        currentCoords: { lat: 17.385, lng: 78.4867 },
        status: 'In Transit',
        latestTelemetry: { temperature: 4.5, humidity: 87, ethylenePpm: 1.0, battery: 96, connectivity: '4G LTE + GPS', timestamp: new Date().toISOString() },
        downtimeLogs: [],
        createdAt: new Date().toISOString(),
      };
      state.shipments.unshift(ship);
      return { shipment: ship };
    }
    return { shipments: state.shipments };
  }
  if (cleanPath.match(/^\/api\/shipments\/[^/]+$/)) {
    const id = cleanPath.split('/')[3];
    const ship = state.shipments.find((s) => s.id === id || s.trackingId === id) || state.shipments[0];
    return {
      shipment: ship,
      telemetryHistory: [
        { timestamp: hrsAgo(6), temperature: 3.9, humidity: 89, ethylenePpm: 1.0 },
        { timestamp: hrsAgo(3), temperature: 4.8, humidity: 86, ethylenePpm: 1.5 },
        { timestamp: minsAgo(3), temperature: 4.2, humidity: 88, ethylenePpm: 1.8 },
      ],
      gpsHistory: state.gpsLocations,
      alerts: state.alerts,
      traceabilitySummary: { trackingId: ship.trackingId, produceType: ship.produceType, journeyDurationHours: 11, totalAlerts: 1, downtimeCount: 1 },
    };
  }
  if (cleanPath.match(/^\/api\/shipments\/[^/]+\/location$/)) {
    return { locations: state.gpsLocations, startCoords: state.shipments[0].startCoords, currentCoords: state.shipments[0].currentCoords, destCoords: state.shipments[0].destCoords };
  }
  if (cleanPath === '/api/storage-units') {
    if (method === 'POST') {
      const unit = { id: `stor_${Date.now()}`, ...body, temperature: Number(body.minTemp || 4), humidity: 88, ethylenePpm: 1.0, status: 'Normal', lastUpdatedAt: new Date().toISOString() };
      state.storageUnits.push(unit);
      return { storageUnit: unit };
    }
    return { storageUnits: state.storageUnits };
  }
  if (cleanPath === '/api/alerts') {
    return { alerts: state.alerts, notificationLogs: state.notificationLogs };
  }
  if (cleanPath.match(/^\/api\/alerts\/[^/]+\/acknowledge$/)) {
    const id = cleanPath.split('/')[3];
    const a = state.alerts.find((x) => x.id === id);
    if (a) a.acknowledged = true;
    return { alert: a };
  }
  if (cleanPath === '/api/audit-logs') return { auditLogs: state.auditLogs };
  return {};
}
