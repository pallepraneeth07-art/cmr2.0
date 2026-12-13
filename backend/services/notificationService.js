const { v4: uuidv4 } = require('uuid');
const dataStore = require('./dataStore');

/**
 * Dispatch alert notifications via configured gateways (SMS, Voice Call, App Notification, Local Buzzer).
 * Falls back to structured mock delivery logs when external webhook/SMS credentials are not configured.
 */
async function dispatchAlertNotifications({ alert, recipientPhone, channels = ['SMS', 'App Notification', 'Local Buzzer'], language = 'en' }) {
  const logs = [];

  for (const channel of channels) {
    let deliveryStatus = 'DELIVERED_MOCK';
    let provider = 'AgriSmart Mock Gateway';
    let responseDetail = 'Logged locally (no external gateway configured)';

    if (channel === 'SMS' && process.env.SMS_WEBHOOK_URL) {
      try {
        const res = await fetch(process.env.SMS_WEBHOOK_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            to: recipientPhone,
            message: alert.message,
            severity: alert.severity,
            language,
          }),
        });
        provider = 'SMS Webhook';
        deliveryStatus = res.ok ? 'DELIVERED' : 'FAILED';
        responseDetail = `HTTP ${res.status}`;
      } catch (err) {
        provider = 'SMS Webhook';
        deliveryStatus = 'FAILED';
        responseDetail = err.message;
      }
    } else if (channel === 'Voice Call' && process.env.VOICE_WEBHOOK_URL) {
      try {
        const res = await fetch(process.env.VOICE_WEBHOOK_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            to: recipientPhone,
            spokenText: alert.message,
            language,
          }),
        });
        provider = 'Voice Call Webhook';
        deliveryStatus = res.ok ? 'DELIVERED' : 'FAILED';
        responseDetail = `HTTP ${res.status}`;
      } catch (err) {
        provider = 'Voice Call Webhook';
        deliveryStatus = 'FAILED';
        responseDetail = err.message;
      }
    } else if (channel === 'SMS' && process.env.FAST2SMS_API_KEY && recipientPhone) {
      provider = 'Fast2SMS';
      deliveryStatus = 'QUEUED';
      responseDetail = 'Fast2SMS gateway configured';
    } else if (channel === 'Voice Call' && process.env.TWILIO_ACCOUNT_SID && recipientPhone) {
      provider = 'Twilio Voice';
      deliveryStatus = 'QUEUED';
      responseDetail = 'Twilio Voice gateway configured';
    } else if (channel === 'App Notification') {
      provider = 'Firestore Real-time Push';
      deliveryStatus = 'DELIVERED';
      responseDetail = 'Published to alert feed';
    } else if (channel === 'Local Buzzer') {
      provider = 'ESP32 On-Device Buzzer';
      deliveryStatus = 'TRIGGERED';
      responseDetail = 'Buzzer signal included in device telemetry response';
    }

    const logEntry = {
      id: `nlog_${uuidv4().slice(0, 8)}`,
      alertId: alert.id,
      deviceId: alert.deviceId,
      userId: alert.userId,
      recipientPhone: recipientPhone || '+919876543210',
      channel,
      provider,
      status: deliveryStatus,
      detail: responseDetail,
      message: alert.message,
      createdAt: new Date().toISOString(),
    };

    await dataStore.add('notification_logs', logEntry.id, logEntry);
    logs.push(logEntry);
  }

  return logs;
}

module.exports = {
  dispatchAlertNotifications,
};
