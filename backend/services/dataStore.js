const { getFirestore, isFirebaseConfigured } = require('../config/firebaseAdmin');

const COLLECTIONS = [
  'users',
  'farms',
  'devices',
  'greenhouses',
  'nursery_zones',
  'crop_recipes',
  'sensor_readings',
  'device_commands',
  'shipments',
  'storage_units',
  'gps_locations',
  'alerts',
  'notification_logs',
  'audit_logs',
];

// In-memory store used seamlessly in Demo Mode or when Firebase Admin credentials are absent
const memoryStore = COLLECTIONS.reduce((acc, col) => {
  acc[col] = new Map();
  return acc;
}, {});

function shouldUseFirestore() {
  return isFirebaseConfigured();
}

async function getById(collection, id) {
  if (!id) return null;
  if (shouldUseFirestore()) {
    const db = getFirestore();
    const doc = await db.collection(collection).doc(String(id)).get();
    if (!doc.exists) return null;
    return { id: doc.id, ...doc.data() };
  }
  const item = memoryStore[collection]?.get(String(id));
  return item ? structuredClone(item) : null;
}

async function set(collection, id, data) {
  const docId = String(id);
  const payload = { ...data, id: docId };

  if (shouldUseFirestore()) {
    const db = getFirestore();
    await db.collection(collection).doc(docId).set(payload, { merge: true });
    return payload;
  }

  const existing = memoryStore[collection]?.get(docId) || {};
  const merged = { ...existing, ...payload };
  memoryStore[collection].set(docId, merged);
  return structuredClone(merged);
}

async function add(collection, id, data) {
  return set(collection, id, data);
}

async function update(collection, id, patch) {
  const docId = String(id);
  if (shouldUseFirestore()) {
    const db = getFirestore();
    const ref = db.collection(collection).doc(docId);
    await ref.set(patch, { merge: true });
    const updated = await ref.get();
    return updated.exists ? { id: updated.id, ...updated.data() } : null;
  }

  const existing = memoryStore[collection]?.get(docId);
  if (!existing) return null;
  const updated = { ...existing, ...patch };
  memoryStore[collection].set(docId, updated);
  return structuredClone(updated);
}

async function query(collection, filters = [], { orderBy, orderDir = 'desc', limit } = {}) {
  if (shouldUseFirestore()) {
    const db = getFirestore();
    let ref = db.collection(collection);
    for (const [field, op, val] of filters) {
      ref = ref.where(field, op, val);
    }
    const snap = await ref.get();
    let results = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    if (orderBy) {
      results.sort((a, b) => compareValues(a[orderBy], b[orderBy], orderDir));
    }
    if (limit && results.length > limit) {
      results = results.slice(0, limit);
    }
    return results;
  }

  let results = Array.from(memoryStore[collection]?.values() || []).map((item) => structuredClone(item));

  for (const [field, op, val] of filters) {
    results = results.filter((doc) => {
      const docVal = doc[field];
      switch (op) {
        case '==':
          return docVal === val;
        case '!=':
          return docVal !== val;
        case 'in':
          return Array.isArray(val) && val.includes(docVal);
        case 'array-contains':
          return Array.isArray(docVal) && docVal.includes(val);
        case '>':
          return docVal > val;
        case '>=':
          return docVal >= val;
        case '<':
          return docVal < val;
        case '<=':
          return docVal <= val;
        default:
          return true;
      }
    });
  }

  if (orderBy) {
    results.sort((a, b) => compareValues(a[orderBy], b[orderBy], orderDir));
  }
  if (limit && results.length > limit) {
    results = results.slice(0, limit);
  }
  return results;
}

async function getAll(collection, options = {}) {
  return query(collection, [], options);
}

function compareValues(a, b, dir = 'desc') {
  if (a === b) return 0;
  if (a === undefined || a === null) return 1;
  if (b === undefined || b === null) return -1;
  const cmp = a > b ? 1 : -1;
  return dir === 'asc' ? cmp : -cmp;
}

function clearMemoryStore() {
  for (const col of COLLECTIONS) {
    memoryStore[col].clear();
  }
}

module.exports = {
  COLLECTIONS,
  getById,
  set,
  add,
  update,
  query,
  getAll,
  clearMemoryStore,
};
