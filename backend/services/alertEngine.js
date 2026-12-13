const { v4: uuidv4 } = require('uuid');
const dataStore = require('./dataStore');
const { dispatchAlertNotifications } = require('./notificationService');

// Cooldown window in ms (default 5 minutes) to prevent SMS/Voice call spamming
const DEFAULT_COOLDOWN_MS = 5 * 60 * 1000;

// In-memory state tracking for hysteresis & cooldowns per deviceId:metric
// Key: `${deviceId}:${metric}` -> { status: 'Normal'|'Warning'|'Critical', lastAlertAt: number, lastAlertId: string }
const metricStateCache = new Map();

const METRIC_LABELS = {
  temperature: { name: 'Temperature', unit: '°C', hysteresis: 1.0 },
  humidity: { name: 'Humidity', unit: '%', hysteresis: 3.0 },
  lightIntensity: { name: 'Light Intensity', unit: 'lux', hysteresis: 50 },
  soilMoisture: { name: 'Soil Moisture', unit: '%', hysteresis: 3.0 },
  ethylenePpm: { name: 'Ethylene Gas', unit: 'ppm', hysteresis: 0.5 },
  battery: { name: 'Device Battery', unit: '%', hysteresis: 5 },
};

/**
 * Evaluate a single metric against normal range, warning limits, critical limits, and hysteresis.
 */
function evaluateMetricWithHysteresis({ deviceId, metric, value, thresholds }) {
  if (value === undefined || value === null || !thresholds) {
    return { status: 'Normal', transition: null };
  }

  const key = `${deviceId}:${metric}`;
  const prevState = metricStateCache.get(key) || { status: 'Normal', lastAlertAt: 0 };
  const meta = METRIC_LABELS[metric] || { name: metric, unit: '', hysteresis: 0 };
  const h = thresholds.hysteresis ?? meta.hysteresis ?? 0;

  const {
    min,
    max,
    warningMin,
    warningMax,
    criticalMin,
    criticalMax,
  } = thresholds;

  const wMin = warningMin ?? min;
  const wMax = warningMax ?? max;
  const cMin = criticalMin ?? (wMin !== undefined ? wMin - h * 2 : undefined);
  const cMax = criticalMax ?? (wMax !== undefined ? wMax + h * 2 : undefined);

  let nextStatus = 'Normal';
  let direction = null;

  // Check Critical first
  if ((cMax !== undefined && value >= cMax) || (cMin !== undefined && value <= cMin)) {
    nextStatus = 'Critical';
    direction = cMax !== undefined && value >= cMax ? 'high' : 'low';
  } else if ((wMax !== undefined && value > wMax) || (wMin !== undefined && value < wMin)) {
    nextStatus = 'Warning';
    direction = wMax !== undefined && value > wMax ? 'high' : 'low';
  } else {
    // Apply hysteresis before recovering back to Normal from Warning/Critical
    if (prevState.status !== 'Normal') {
      const recoveredHigh = wMax === undefined || value <= wMax - h;
      const recoveredLow = wMin === undefined || value >= wMin + h;
      if (recoveredHigh && recoveredLow) {
        nextStatus = 'Normal';
      } else {
        // Stay in previous non-normal band inside hysteresis deadband
        nextStatus = prevState.status;
      }
    }
  }

  return {
    status: nextStatus,
    prevStatus: prevState.status,
    lastAlertAt: prevState.lastAlertAt,
    direction,
    limits: { wMin, wMax, cMin, cMax },
  };
}

/**
 * Build default threshold structure from a crop recipe or storage thresholds.
 */
function buildThresholdsFromRecipe(recipe = {}) {
  return {
    temperature: {
      min: recipe.minTemp ?? 18,
      max: recipe.maxTemp ?? 30,
      warningMin: recipe.minTemp ?? 18,
      warningMax: recipe.maxTemp ?? 30,
      criticalMin: (recipe.minTemp ?? 18) - 4,
      criticalMax: (recipe.maxTemp ?? 30) + 3,
      hysteresis: 1.0,
    },
    humidity: {
      min: recipe.minHumidity ?? 50,
      max: recipe.maxHumidity ?? 80,
      warningMin: recipe.minHumidity ?? 50,
      warningMax: recipe.maxHumidity ?? 80,
      criticalMin: (recipe.minHumidity ?? 50) - 10,
      criticalMax: (recipe.maxHumidity ?? 80) + 10,
      hysteresis: 3.0,
    },
    lightIntensity: {
      min: recipe.minLight ?? 400,
      max: recipe.maxLight ?? 2500,
      warningMin: recipe.minLight ?? 400,
      warningMax: recipe.maxLight ?? 2500,
      criticalMin: (recipe.minLight ?? 400) - 200,
      criticalMax: (recipe.maxLight ?? 2500) + 1000,
      hysteresis: 50,
    },
    soilMoisture: {
      min: recipe.minSoilMoisture ?? 40,
      max: recipe.maxSoilMoisture ?? 75,
      warningMin: recipe.minSoilMoisture ?? 40,
      warningMax: recipe.maxSoilMoisture ?? 75,
      criticalMin: (recipe.minSoilMoisture ?? 40) - 12,
      criticalMax: (recipe.maxSoilMoisture ?? 75) + 12,
      hysteresis: 3.0,
    },
  };
}

/**
 * Evaluate greenhouse telemetry, generate alerts with cooldown & auto-recovery,
 * and trigger automatic actuator commands when autoControl is enabled.
 */
async function evaluateGreenhouseTelemetry({ device, greenhouse, recipe, reading, user }) {
  const thresholdsMap = buildThresholdsFromRecipe(recipe);
  const metricsToEvaluate = ['temperature', 'humidity', 'lightIntensity', 'soilMoisture'];
  const triggeredAlerts = [];
  const autoActions = [];
  const metricStatuses = {};

  const now = Date.now();
  const cooldownMs = Number(process.env.ALERT_COOLDOWN_MS || DEFAULT_COOLDOWN_MS);

  for (const metric of metricsToEvaluate) {
    const value = reading[metric];
    if (value === undefined || value === null) continue;

    const evalResult = evaluateMetricWithHysteresis({
      deviceId: device.id,
      metric,
      value,
      thresholds: thresholdsMap[metric],
    });
    metricStatuses[metric] = evalResult.status;

    const key = `${device.id}:${metric}`;
    const meta = METRIC_LABELS[metric];

    // Auto-recovery notification when transitioning from Warning/Critical back to Normal
    if (evalResult.prevStatus !== 'Normal' && evalResult.status === 'Normal') {
      const recoveryAlert = {
        id: `alt_${uuidv4().slice(0, 8)}`,
        deviceId: device.id,
        greenhouseId: greenhouse?.id || null,
        userId: device.ownerId,
        zoneName: greenhouse?.name || device.name,
        metric,
        value,
        unit: meta.unit,
        severity: 'Normal',
        isRecovery: true,
        acknowledged: false,
        title: `${meta.name} Returned to Normal`,
        message: `Auto-Recovery: ${greenhouse?.name || device.name} ${meta.name.toLowerCase()} stabilized at ${value}${meta.unit}.`,
        automatedAction: 'System returned to normal monitoring band.',
        channels: ['App Notification', 'SMS'],
        createdAt: new Date().toISOString(),
      };

      await dataStore.add('alerts', recoveryAlert.id, recoveryAlert);
      await dispatchAlertNotifications({
        alert: recoveryAlert,
        recipientPhone: user?.phone,
        channels: recoveryAlert.channels,
        language: user?.language || 'en',
      });
      metricStateCache.set(key, { status: 'Normal', lastAlertAt: now });
      triggeredAlerts.push(recoveryAlert);
      continue;
    }

    // Handle Warning or Critical breach
    if (evalResult.status === 'Warning' || evalResult.status === 'Critical') {
      const isEscalation = evalResult.prevStatus === 'Warning' && evalResult.status === 'Critical';
      const cooldownElapsed = now - evalResult.lastAlertAt >= cooldownMs;

      // Determine automated climate control action
      let automatedAction = 'Monitoring threshold breach.';
      if (recipe?.autoControl !== false) {
        if (metric === 'temperature' && evalResult.direction === 'high') {
          automatedAction = 'Exhaust fan activated automatically.';
          autoActions.push({ actuator: 'exhaustFan', state: 'ON', reason: `High temperature (${value}°C)` });
        } else if (metric === 'temperature' && evalResult.direction === 'low') {
          automatedAction = 'Exhaust fan turned OFF to retain warmth.';
          autoActions.push({ actuator: 'exhaustFan', state: 'OFF', reason: `Low temperature (${value}°C)` });
        } else if (metric === 'soilMoisture' && evalResult.direction === 'low') {
          automatedAction = 'Water pump activated automatically for irrigation.';
          autoActions.push({ actuator: 'waterPump', state: 'ON', reason: `Low soil moisture (${value}%)` });
        } else if (metric === 'soilMoisture' && evalResult.direction === 'high') {
          automatedAction = 'Water pump turned OFF to prevent over-watering.';
          autoActions.push({ actuator: 'waterPump', state: 'OFF', reason: `High soil moisture (${value}%)` });
        } else if (metric === 'lightIntensity' && evalResult.direction === 'low') {
          automatedAction = 'Grow light activated automatically.';
          autoActions.push({ actuator: 'growLight', state: 'ON', reason: `Low light (${value} lux)` });
        }
      }

      if (evalResult.prevStatus === 'Normal' || isEscalation || cooldownElapsed) {
        const limitVal = evalResult.direction === 'high' ? evalResult.limits.wMax : evalResult.limits.wMin;
        const channels =
          evalResult.status === 'Critical'
            ? ['SMS', 'Voice Call', 'App Notification', 'Local Buzzer']
            : ['SMS', 'App Notification'];

        const alertObj = {
          id: `alt_${uuidv4().slice(0, 8)}`,
          deviceId: device.id,
          greenhouseId: greenhouse?.id || null,
          userId: device.ownerId,
          zoneName: greenhouse?.name || device.name,
          metric,
          value,
          unit: meta.unit,
          severity: evalResult.status,
          isRecovery: false,
          acknowledged: false,
          title: `${evalResult.status}: ${meta.name} ${evalResult.direction === 'high' ? 'Exceeded' : 'Below'} Safe Limit`,
          message: `${evalResult.status}: ${greenhouse?.name || device.name} ${meta.name.toLowerCase()} is ${value}${meta.unit} (limit ${limitVal}${meta.unit}). ${automatedAction}`,
          automatedAction,
          channels,
          createdAt: new Date().toISOString(),
        };

        await dataStore.add('alerts', alertObj.id, alertObj);
        await dispatchAlertNotifications({
          alert: alertObj,
          recipientPhone: user?.phone,
          channels,
          language: user?.language || 'en',
        });

        metricStateCache.set(key, { status: evalResult.status, lastAlertAt: now });
        triggeredAlerts.push(alertObj);
      } else {
        // Update status even if inside cooldown
        metricStateCache.set(key, { status: evalResult.status, lastAlertAt: evalResult.lastAlertAt });
      }
    }
  }

  // Persist automated actuator commands separately in device_commands
  for (const act of autoActions) {
    const cmd = {
      id: `cmd_${uuidv4().slice(0, 8)}`,
      deviceId: device.id,
      actuator: act.actuator,
      desiredState: act.state,
      status: 'CONFIRMED',
      source: 'AUTO_CLIMATE_ENGINE',
      reason: act.reason,
      createdAt: new Date().toISOString(),
      ackedAt: new Date().toISOString(),
    };
    await dataStore.add('device_commands', cmd.id, cmd);
    await dataStore.update('devices', device.id, {
      [`actuators.${act.actuator}`]: act.state,
      actuators: {
        ...(device.actuators || {}),
        [act.actuator]: act.state,
      },
    });
  }

  return { metricStatuses, triggeredAlerts, autoActions };
}

/**
 * Evaluate Cold Chain / Cold Storage telemetry for temperature, humidity, ethylene gas, and battery.
 */
async function evaluateColdChainTelemetry({ device, shipment, storageUnit, reading, user }) {
  const target = shipment || storageUnit;
  const thresholdsMap = {
    temperature: {
      min: target?.minTemp ?? 2,
      max: target?.maxTemp ?? 8,
      warningMin: target?.minTemp ?? 2,
      warningMax: target?.maxTemp ?? 8,
      criticalMin: (target?.minTemp ?? 2) - 2,
      criticalMax: (target?.maxTemp ?? 8) + 3,
      hysteresis: 0.5,
    },
    humidity: {
      min: target?.minHumidity ?? 80,
      max: target?.maxHumidity ?? 95,
      warningMin: target?.minHumidity ?? 80,
      warningMax: target?.maxHumidity ?? 95,
      criticalMin: (target?.minHumidity ?? 80) - 10,
      criticalMax: (target?.maxHumidity ?? 95) + 4,
      hysteresis: 2.0,
    },
    ethylenePpm: {
      min: 0,
      max: target?.maxEthylene ?? 5.0,
      warningMin: 0,
      warningMax: target?.maxEthylene ?? 5.0,
      criticalMin: 0,
      criticalMax: (target?.maxEthylene ?? 5.0) + 3.0,
      hysteresis: 0.4,
    },
    battery: {
      min: 20,
      max: 100,
      warningMin: 20,
      warningMax: 100,
      criticalMin: 10,
      criticalMax: 105,
      hysteresis: 5,
    },
  };

  const triggeredAlerts = [];
  const metricStatuses = {};
  const now = Date.now();
  const cooldownMs = Number(process.env.ALERT_COOLDOWN_MS || DEFAULT_COOLDOWN_MS);

  for (const metric of ['temperature', 'humidity', 'ethylenePpm', 'battery']) {
    const value = reading[metric];
    if (value === undefined || value === null) continue;

    const evalResult = evaluateMetricWithHysteresis({
      deviceId: device.id,
      metric,
      value,
      thresholds: thresholdsMap[metric],
    });
    metricStatuses[metric] = evalResult.status;

    const key = `${device.id}:${metric}`;
    const meta = METRIC_LABELS[metric];

    if (evalResult.prevStatus !== 'Normal' && evalResult.status === 'Normal') {
      const recoveryAlert = {
        id: `alt_${uuidv4().slice(0, 8)}`,
        deviceId: device.id,
        shipmentId: shipment?.id || null,
        storageUnitId: storageUnit?.id || null,
        userId: device.ownerId,
        zoneName: shipment ? `Shipment ${shipment.trackingId}` : storageUnit?.name || device.name,
        metric,
        value,
        unit: meta.unit,
        severity: 'Normal',
        isRecovery: true,
        acknowledged: false,
        title: `Cold Chain ${meta.name} Stabilized`,
        message: `Auto-Recovery: ${shipment ? `Shipment ${shipment.trackingId}` : storageUnit?.name} ${meta.name.toLowerCase()} returned to ${value}${meta.unit}.`,
        automatedAction: 'Cold chain unit back within safe range.',
        channels: ['App Notification'],
        createdAt: new Date().toISOString(),
      };
      await dataStore.add('alerts', recoveryAlert.id, recoveryAlert);
      metricStateCache.set(key, { status: 'Normal', lastAlertAt: now });
      triggeredAlerts.push(recoveryAlert);
      continue;
    }

    if (evalResult.status === 'Warning' || evalResult.status === 'Critical') {
      const isEscalation = evalResult.prevStatus === 'Warning' && evalResult.status === 'Critical';
      const cooldownElapsed = now - evalResult.lastAlertAt >= cooldownMs;
      if (evalResult.prevStatus === 'Normal' || isEscalation || cooldownElapsed) {
        const automatedAction =
          metric === 'ethylenePpm'
            ? 'Ventilation & ethylene scrubber alert dispatched to driver.'
            : metric === 'temperature'
              ? 'Cooling compressor boost requested & driver notified.'
              : 'Operator notified via SMS & Voice Call.';

        const channels =
          evalResult.status === 'Critical'
            ? ['SMS', 'Voice Call', 'App Notification', 'Local Buzzer']
            : ['SMS', 'App Notification'];

        const alertObj = {
          id: `alt_${uuidv4().slice(0, 8)}`,
          deviceId: device.id,
          shipmentId: shipment?.id || null,
          storageUnitId: storageUnit?.id || null,
          userId: device.ownerId,
          zoneName: shipment ? `Shipment ${shipment.trackingId}` : storageUnit?.name || device.name,
          metric,
          value,
          unit: meta.unit,
          severity: evalResult.status,
          isRecovery: false,
          acknowledged: false,
          title: `${evalResult.status}: Cold Chain ${meta.name} Alert`,
          message: `${evalResult.status}: ${shipment ? `Shipment ${shipment.trackingId}` : storageUnit?.name} ${meta.name.toLowerCase()} recorded ${value}${meta.unit}. ${automatedAction}`,
          automatedAction,
          channels,
          createdAt: new Date().toISOString(),
        };
        await dataStore.add('alerts', alertObj.id, alertObj);
        await dispatchAlertNotifications({
          alert: alertObj,
          recipientPhone: shipment?.mobileNumber || user?.phone,
          channels,
          language: user?.language || 'en',
        });
        metricStateCache.set(key, { status: evalResult.status, lastAlertAt: now });
        triggeredAlerts.push(alertObj);
      }
    }
  }

  return { metricStatuses, triggeredAlerts };
}

module.exports = {
  evaluateGreenhouseTelemetry,
  evaluateColdChainTelemetry,
  buildThresholdsFromRecipe,
};
