import { localDemoFallback } from './demoFallback';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000').replace(/\/$/, '');

function getStoredToken() {
  return localStorage.getItem('agrismart_token') || '';
}

function isOfflineDemoMode() {
  return localStorage.getItem('agrismart_offline_demo') === 'true';
}

async function request(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  if (isOfflineDemoMode()) {
    return localDemoFallback(path, options);
  }

  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `Request failed (${res.status})`);
    }
    return data;
  } catch (err) {
    // Graceful fallback to local seeded state if backend server is unreachable in Demo Mode
    if (err.name === 'TypeError' || err.message.includes('Failed to fetch')) {
      return localDemoFallback(path, options);
    }
    throw err;
  }
}

export const api = {
  health: () => request('/health'),
  register: (payload) => request('/api/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) => request('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  requestOtp: (phone) => request('/api/auth/otp/request', { method: 'POST', body: JSON.stringify({ phone }) }),
  verifyOtp: (phone, otp) => request('/api/auth/otp/verify', { method: 'POST', body: JSON.stringify({ phone, otp }) }),
  me: () => request('/api/auth/me'),

  listDevices: () => request('/api/devices'),
  registerDevice: (payload) => request('/api/devices', { method: 'POST', body: JSON.stringify(payload) }),
  sendDeviceCommand: (deviceId, actuator, desiredState) =>
    request(`/api/devices/${deviceId}/commands`, {
      method: 'POST',
      body: JSON.stringify({ actuator, desiredState }),
    }),
  getDeviceCommands: (deviceId) => request(`/api/devices/${deviceId}/commands`),

  listGreenhouses: () => request('/api/greenhouses'),
  getGreenhouse: (id) => request(`/api/greenhouse/${id}`),
  ingestGreenhouseReadings: (payload) =>
    request('/api/greenhouse/readings', { method: 'POST', body: JSON.stringify(payload) }),
  updateGreenhouseRecipe: (id, payload) =>
    request(`/api/greenhouse/${id}/recipe`, { method: 'PUT', body: JSON.stringify(payload) }),

  listNurseryZones: () => request('/api/nursery/zones'),
  createNurseryZone: (payload) =>
    request('/api/nursery/zones', { method: 'POST', body: JSON.stringify(payload) }),

  listShipments: () => request('/api/shipments'),
  createShipment: (payload) => request('/api/shipments', { method: 'POST', body: JSON.stringify(payload) }),
  getShipment: (id, isPublic = false) =>
    request(`/api/shipments/${id}${isPublic ? '?public=true' : ''}`),
  getShipmentLocations: (id) => request(`/api/shipments/${id}/location`),
  ingestColdChainReadings: (payload) =>
    request('/api/coldchain/readings', { method: 'POST', body: JSON.stringify(payload) }),

  listStorageUnits: () => request('/api/storage-units'),
  createStorageUnit: (payload) =>
    request('/api/storage-units', { method: 'POST', body: JSON.stringify(payload) }),

  listAlerts: (severity = 'All') => request(`/api/alerts?severity=${encodeURIComponent(severity)}`),
  acknowledgeAlert: (id) => request(`/api/alerts/${id}/acknowledge`, { method: 'POST' }),
  getAuditLogs: () => request('/api/audit-logs'),
  seedDemo: (force = false) => request('/api/demo/seed', { method: 'POST', body: JSON.stringify({ force }) }),
};
