import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import {
  Thermometer,
  Droplets,
  Sun,
  Sprout,
  Lightbulb,
  AlertOctagon,
  Truck,
  Mic,
  RefreshCw,
  BookOpen,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import KpiCard from '../components/KpiCard';
import StatusBadge from '../components/StatusBadge';
import VoiceAssistant from '../components/VoiceAssistant';
import {
  AnimatedFanSvg,
  AnimatedWaterGauge,
  AnimatedGrowLight,
  AnimatedThermometer,
} from '../components/HardwareAnimations';
import { api } from '../services/api';

export default function DashboardPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [device, setDevice] = useState(null);
  const [recipe, setRecipe] = useState(null);
  const [readings, setReadings] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [pendingActuators, setPendingActuators] = useState({});
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [overrideBanner, setOverrideBanner] = useState('');

  const loadDashboard = useCallback(async () => {
    try {
      const [ghData, alertData] = await Promise.all([api.getGreenhouse('gh_1'), api.listAlerts('All')]);
      setDevice(ghData.device || null);
      setRecipe(ghData.recipe || null);
      setReadings(ghData.readings || []);
      setAlerts((alertData.alerts || []).slice(0, 4));
    } catch (err) {
      console.error('Dashboard load error:', err);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
    const timer = setInterval(loadDashboard, 10000);
    return () => clearInterval(timer);
  }, [loadDashboard]);

  const latest = device?.latestReading || {
    temperature: 28.5,
    humidity: 65,
    lightIntensity: 850,
    soilMoisture: 48,
    timestamp: new Date().toISOString(),
  };

  const actuators = device?.actuators || {
    exhaustFan: 'OFF',
    waterPump: 'ON',
    growLight: 'OFF',
  };

  const handleToggleActuator = async (actuatorKey) => {
    const devId = device?.id || 'ESP32-GH-001';
    const nextState = actuators[actuatorKey] === 'ON' ? 'OFF' : 'ON';
    setPendingActuators((prev) => ({ ...prev, [actuatorKey]: 'PENDING_ACK' }));

    try {
      await api.sendDeviceCommand(devId, actuatorKey, nextState);
      setTimeout(async () => {
        await loadDashboard();
        setPendingActuators((prev) => {
          const copy = { ...prev };
          delete copy[actuatorKey];
          return copy;
        });
      }, 1700);
    } catch (err) {
      setPendingActuators((prev) => {
        const copy = { ...prev };
        delete copy[actuatorKey];
        return copy;
      });
    }
  };

  const handleEmergencyOverride = async () => {
    const devId = device?.id || 'ESP32-GH-001';
    setOverrideBanner('Emergency Override Sent: Activating Exhaust Fan & Stopping Water Pump...');
    await Promise.all([
      api.sendDeviceCommand(devId, 'exhaustFan', 'ON'),
      api.sendDeviceCommand(devId, 'waterPump', 'OFF'),
    ]);
    setTimeout(() => {
      loadDashboard();
      setOverrideBanner('Emergency Manual Override Confirmed on ESP32.');
    }, 1700);
  };

  const chartData = readings.map((r) => ({
    time: new Date(r.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    Temperature: r.temperature,
    Humidity: r.humidity,
    Soil: r.soilMoisture,
  }));

  return (
    <div className="space-y-6">
      {/* Header Status Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">{t('dashboard.title')}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
            <StatusBadge status={device?.status || 'Online'} label={device?.status === 'Offline' ? t('dashboard.offline') : t('dashboard.online')} />
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-900">
              {t('dashboard.activeCrop')}: {recipe?.crop || 'Tomato'} ({recipe?.growthStage || 'Flowering'})
            </span>
            <span className="text-xs font-medium text-slate-500">
              {t('dashboard.lastSync')}: {new Date(device?.lastSyncAt || Date.now()).toLocaleTimeString()}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={loadDashboard}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm font-bold text-slate-800 hover:bg-slate-100"
        >
          <RefreshCw className="h-4 w-4" />
          Sync Now
        </button>
      </div>

      {overrideBanner && (
        <div className="rounded-2xl border-2 border-rose-300 bg-rose-50 p-4 text-sm font-extrabold text-rose-900">
          {overrideBanner}
        </div>
      )}

      {/* 4 Primary KPI Cards */}
      <motion.div
        initial="hidden"
        animate="show"
        variants={{
          hidden: {},
          show: { transition: { staggerChildren: 0.08 } },
        }}
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <KpiCard
          title={t('dashboard.temperature')}
          value={latest.temperature}
          unit="°C"
          icon={Thermometer}
          status={latest.temperature > (recipe?.maxTemp ?? 30) ? 'Critical' : 'Normal'}
          rangeText={`${t('greenhouse.recommendedRange')}: ${recipe?.minTemp ?? 18}–${recipe?.maxTemp ?? 30}°C`}
          visual={
            <AnimatedThermometer
              temperature={latest.temperature}
              status={latest.temperature > (recipe?.maxTemp ?? 30) ? 'Critical' : 'Normal'}
            />
          }
          accent="rose"
        />
        <KpiCard
          title={t('dashboard.humidity')}
          value={latest.humidity}
          unit="%"
          icon={Droplets}
          status={latest.humidity > (recipe?.maxHumidity ?? 85) || latest.humidity < (recipe?.minHumidity ?? 45) ? 'Warning' : 'Normal'}
          rangeText={`${t('greenhouse.recommendedRange')}: ${recipe?.minHumidity ?? 55}–${recipe?.maxHumidity ?? 80}%`}
          accent="sky"
        />
        <KpiCard
          title={t('dashboard.lightIntensity')}
          value={latest.lightIntensity}
          unit="lux"
          icon={Sun}
          status="Normal"
          rangeText={`${t('greenhouse.recommendedRange')}: ${recipe?.minLight ?? 500}–${recipe?.maxLight ?? 2400} lux`}
          accent="amber"
        />
        <KpiCard
          title={t('dashboard.soilMoisture')}
          value={latest.soilMoisture}
          unit="%"
          icon={Sprout}
          status={latest.soilMoisture < (recipe?.minSoilMoisture ?? 45) ? 'Warning' : 'Normal'}
          rangeText={`${t('greenhouse.recommendedRange')}: ${recipe?.minSoilMoisture ?? 45}–${recipe?.maxSoilMoisture ?? 75}%`}
          visual={<AnimatedWaterGauge isOn={actuators.waterPump === 'ON'} level={latest.soilMoisture} height={48} />}
          accent="emerald"
        />
      </motion.div>

      {/* Tactile Actuator Controls + Quick Actions */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-7">
          <h2 className="text-lg font-extrabold text-slate-900">{t('dashboard.controlsTitle')}</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {[
              { key: 'exhaustFan', label: t('dashboard.exhaustFan') },
              { key: 'waterPump', label: t('dashboard.waterPump') },
              { key: 'growLight', label: t('dashboard.growLight') },
            ].map(({ key, label }) => {
              const isOn = actuators[key] === 'ON';
              const isPending = pendingActuators[key] === 'PENDING_ACK';
              return (
                <motion.button
                  key={key}
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  whileHover={{ y: -2 }}
                  onClick={() => handleToggleActuator(key)}
                  className={`flex flex-col items-center justify-between rounded-2xl border-2 p-5 text-center transition-colors ${
                    isPending
                      ? 'border-amber-400 bg-amber-50'
                      : isOn
                        ? 'border-emerald-600 bg-emerald-50 shadow-md'
                        : 'border-slate-200 bg-slate-50 hover:border-slate-300'
                  }`}
                >
                  {key === 'exhaustFan' && (
                    <div className={`flex h-16 w-16 items-center justify-center rounded-2xl ${isOn ? 'bg-emerald-700 text-white' : 'bg-slate-200 text-slate-700'}`}>
                      <AnimatedFanSvg isOn={isOn} size={44} />
                    </div>
                  )}

                  {key === 'waterPump' && (
                    <AnimatedWaterGauge isOn={isOn} level={latest.soilMoisture} height={64} />
                  )}

                  {key === 'growLight' && (
                    <AnimatedGrowLight isOn={isOn}>
                      <div className={`flex h-16 w-16 items-center justify-center rounded-2xl ${isOn ? 'bg-amber-500 text-white shadow-lg' : 'bg-slate-200 text-slate-700'}`}>
                        <Lightbulb className="h-9 w-9" />
                      </div>
                    </AnimatedGrowLight>
                  )}

                  <div className="mt-3 text-base font-extrabold text-slate-900">{label}</div>
                  <div className="mt-2">
                    {isPending ? (
                      <StatusBadge status="PENDING_ACK" label={t('dashboard.pendingAck')} />
                    ) : (
                      <span
                        className={`inline-block rounded-full px-4 py-1 text-sm font-extrabold ${
                          isOn ? 'bg-emerald-700 text-white' : 'bg-slate-300 text-slate-800'
                        }`}
                      >
                        {isOn ? t('dashboard.on') : t('dashboard.off')}
                      </span>
                    )}
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Farmer-Friendly Quick Actions */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-5">
          <h2 className="text-lg font-extrabold text-slate-900">{t('dashboard.quickActions')}</h2>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={handleEmergencyOverride}
              className="flex items-center gap-3 rounded-2xl bg-rose-700 p-4 text-left text-sm font-extrabold text-white shadow hover:bg-rose-800"
            >
              <AlertOctagon className="h-6 w-6 shrink-0" />
              <span>{t('dashboard.emergencyOverride')}</span>
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => navigate('/greenhouse')}
              className="flex items-center gap-3 rounded-2xl bg-emerald-700 p-4 text-left text-sm font-extrabold text-white shadow hover:bg-emerald-800"
            >
              <Sprout className="h-6 w-6 shrink-0" />
              <span>{t('dashboard.checkGreenhouse')}</span>
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => navigate('/cold-chain')}
              className="flex items-center gap-3 rounded-2xl bg-sky-700 p-4 text-left text-sm font-extrabold text-white shadow hover:bg-sky-800"
            >
              <Truck className="h-6 w-6 shrink-0" />
              <span>{t('dashboard.trackShipment')}</span>
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => navigate('/crop-guide')}
              className="flex items-center gap-3 rounded-2xl bg-teal-700 p-4 text-left text-sm font-extrabold text-white shadow hover:bg-teal-800"
            >
              <BookOpen className="h-6 w-6 shrink-0" />
              <span>{t('nav.cropGuide')}</span>
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => setVoiceOpen(true)}
              className="flex items-center justify-center gap-3 rounded-2xl bg-amber-400 p-4 text-left text-sm font-extrabold text-slate-950 shadow hover:bg-amber-300 sm:col-span-2"
            >
              <Mic className="h-6 w-6 shrink-0" />
              <span>{t('dashboard.voiceAssistant')}</span>
            </motion.button>
          </div>
        </div>
      </div>

      {/* Chart + Recent Alerts */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-7">
          <h2 className="text-lg font-extrabold text-slate-900">{t('dashboard.envTrend')}</h2>
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="time" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Area type="monotone" dataKey="Temperature" stroke="#e11d48" fill="#ffe4e6" strokeWidth={2.5} name="Temp (°C)" />
                <Area type="monotone" dataKey="Humidity" stroke="#0284c7" fill="#e0f2fe" strokeWidth={2.5} name="Humidity (%)" />
                <Area type="monotone" dataKey="Soil" stroke="#059669" fill="#d1fae5" strokeWidth={2.5} name="Soil (%)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900">{t('dashboard.recentAlerts')}</h2>
            <button
              type="button"
              onClick={() => navigate('/alerts')}
              className="text-xs font-extrabold text-emerald-700 hover:underline"
            >
              View All
            </button>
          </div>
          <div className="mt-4 space-y-3">
            {alerts.map((a) => (
              <div key={a.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <StatusBadge status={a.severity} />
                  <span className="text-[11px] font-medium text-slate-500">
                    {new Date(a.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <p className="mt-2 text-sm font-bold text-slate-900">{a.title}</p>
                <p className="mt-0.5 text-xs text-slate-600">{a.automatedAction}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {voiceOpen && <VoiceAssistant externalOpen={voiceOpen} onCloseExternal={() => setVoiceOpen(false)} />}
    </div>
  );
}
