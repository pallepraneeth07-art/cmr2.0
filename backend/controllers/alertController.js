const { v4: uuidv4 } = require('uuid');
const dataStore = require('../services/dataStore');
const { isUserAuthorizedForDevice } = require('../middleware/authMiddleware');

async function listAlerts(req, res) {
  try {
    const { severity } = req.query;
    const allAlerts = await dataStore.getAll('alerts', { orderBy: 'createdAt', orderDir: 'desc' });
    const allDevices = await dataStore.getAll('devices');
    const deviceMap = new Map(allDevices.map((d) => [d.id, d]));

    let authorized = allAlerts.filter((a) => {
      if (req.user.role === 'Administrator') return true;
      if (a.userId === req.user.id || a.userId === req.user.uid) return true;
      const dev = deviceMap.get(a.deviceId);
      if (dev && isUserAuthorizedForDevice(req.user, dev)) return true;
      return false;
    });

    if (severity && severity !== 'All') {
      authorized = authorized.filter((a) => a.severity.toLowerCase() === severity.toLowerCase());
    }

    const notificationLogs = await dataStore.getAll('notification_logs', {
      orderBy: 'createdAt',
      orderDir: 'desc',
      limit: 50,
    });

    return res.json({ alerts: authorized, notificationLogs });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

async function acknowledgeAlert(req, res) {
  try {
    const { id } = req.params;
    const alert = await dataStore.getById('alerts', id);
    if (!alert) return res.status(404).json({ error: 'Alert not found.' });

    const updated = await dataStore.update('alerts', id, {
      acknowledged: true,
      acknowledgedBy: req.user.id || req.user.uid,
      acknowledgedAt: new Date().toISOString(),
    });

    await dataStore.add('audit_logs', `audit_${uuidv4().slice(0, 8)}`, {
      actorId: req.user.id || req.user.uid,
      actorRole: req.user.role,
      action: 'ALERT_ACKNOWLEDGED',
      targetId: id,
      detail: `Acknowledged alert: ${alert.title}`,
      createdAt: new Date().toISOString(),
    });

    return res.json({ alert: updated });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

async function getAuditLogs(req, res) {
  try {
    const logs = await dataStore.getAll('audit_logs', { orderBy: 'createdAt', orderDir: 'desc', limit: 100 });
    return res.json({ auditLogs: logs });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

module.exports = {
  listAlerts,
  acknowledgeAlert,
  getAuditLogs,
};
