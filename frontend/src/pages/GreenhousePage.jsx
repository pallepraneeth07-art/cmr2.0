import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Thermometer, Droplets, Sun, Sprout, Lightbulb, Save, Flame, Grid, BookOpen } from 'lucide-react';
import KpiCard from '../components/KpiCard';
import StatusBadge from '../components/StatusBadge';
import {
  AnimatedFanSvg,
  AnimatedWaterGauge,
  AnimatedGrowLight,
  AnimatedThermometer,
} from '../components/HardwareAnimations';
import { api } from '../services/api';

const CROPS = ['Tomato', 'Chilli', 'Capsicum', 'Cucumber', 'Strawberry', 'Banana', 'Rose', 'Leafy Greens'];
const STAGES = ['Seedling', 'Vegetative', 'Flowering', 'Fruiting'];

export default function GreenhousePage() {
  const { t } = useTranslation();
  const [greenhouse, setGreenhouse] = useState(null);
  const [device, setDevice] = useState(null);
  const [commands, setCommands] = useState([]);
  const [pendingMap, setPendingMap] = useState({});
  const [savingMsg, setSavingMsg] = useState('');

  const [recipeForm, setRecipeForm] = useState({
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
  });

  const loadData = useCallback(async () => {
    const res = await api.getGreenhouse('gh_1');
    setGreenhouse(res.greenhouse);
    setDevice(res.device);
    setCommands(res.commands || []);
    if (res.recipe) {
      setRecipeForm({
        crop: res.recipe.crop || 'Tomato',
        growthStage: res.recipe.growthStage || 'Flowering',
        minTemp: res.recipe.minTemp ?? 18,
        maxTemp: res.recipe.maxTemp ?? 30,
        minHumidity: res.recipe.minHumidity ?? 55,
        maxHumidity: res.recipe.maxHumidity ?? 80,
        minLight: res.recipe.minLight ?? 500,
        maxLight: res.recipe.maxLight ?? 2400,
        minSoilMoisture: res.recipe.minSoilMoisture ?? 45,
        maxSoilMoisture: res.recipe.maxSoilMoisture ?? 75,
        autoControl: res.recipe.autoControl !== false,
      });
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const reading = device?.latestReading || {
    temperature: 28.5,
    humidity: 65,
    lightIntensity: 850,
    soilMoisture: 48,
    timestamp: new Date().toISOString(),
  };

  const actuators = device?.actuators || { exhaustFan: 'OFF', waterPump: 'ON', growLight: 'OFF' };

  const getMetricStatus = (val, min, max, criticalDelta = 3) => {
    if (val >= max + criticalDelta || val <= min - criticalDelta) return 'Critical';
    if (val > max || val < min) return 'Warning';
    return 'Normal';
  };

  const sendActuator = async (actuator, desiredState) => {
    const devId = device?.id || 'ESP32-GH-001';
    setPendingMap((p) => ({ ...p, [actuator]: true }));
    await api.sendDeviceCommand(devId, actuator, desiredState);
    setTimeout(async () => {
      await loadData();
      setPendingMap((p) => ({ ...p, [actuator]: false }));
    }, 1700);
  };

  const handleSaveRecipe = async (e) => {
    e.preventDefault();
    await api.updateGreenhouseRecipe(greenhouse?.id || 'gh_1', recipeForm);
    setSavingMsg('Crop Recipe saved & synced to alert engine!');
    setTimeout(() => setSavingMsg(''), 4000);
    loadData();
  };

  const handleSimulateSpike = async () => {
    await api.ingestGreenhouseReadings({
      deviceId: device?.id || 'ESP32-GH-001',
      temperature: Number(recipeForm.maxTemp) + 3.5,
      humidity: 52,
      lightIntensity: 1450,
      soilMoisture: 36,
    });
    setSavingMsg('Simulated high-temp telemetry (33.5°C)! Check Alerts & Exhaust Fan state.');
    loadData();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">{t('greenhouse.title')}</h1>
          <p className="mt-1 text-sm text-slate-600">
            {greenhouse?.name || 'Greenhouse Block A'} • ESP32 ID: <span className="font-mono font-bold">{device?.id || 'ESP32-GH-001'}</span>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleSimulateSpike}
            className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-extrabold text-slate-950 hover:bg-amber-400"
          >
            <Flame className="h-4 w-4" />
            {t('greenhouse.simulateSpike')}
          </button>
          <Link
            to="/crop-guide"
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-700 bg-emerald-50 px-4 py-2.5 text-sm font-extrabold text-emerald-900 hover:bg-emerald-100"
          >
            <BookOpen className="h-4 w-4" />
            {t('nav.cropGuide')}
          </Link>
          <Link
            to="/nursery"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-extrabold text-white hover:bg-emerald-800"
          >
            <Grid className="h-4 w-4" />
            {t('nav.nursery')}
          </Link>
        </div>
      </div>

      {savingMsg && (
        <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-sm font-extrabold text-emerald-900">
          {savingMsg}
        </div>
      )}

      {/* A. Live Environmental Monitoring */}
      <section>
        <h2 className="mb-3 text-lg font-extrabold text-slate-900">A. {t('greenhouse.liveMonitoring')}</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard
            title="DHT22/SHT31 Temperature"
            value={reading.temperature}
            unit="°C"
            icon={Thermometer}
            status={getMetricStatus(reading.temperature, recipeForm.minTemp, recipeForm.maxTemp)}
            rangeText={`${t('greenhouse.recommendedRange')}: ${recipeForm.minTemp}–${recipeForm.maxTemp}°C`}
            updatedAt={`${t('greenhouse.lastUpdated')}: ${new Date(reading.timestamp).toLocaleTimeString()}`}
            visual={
              <AnimatedThermometer
                temperature={reading.temperature}
                status={getMetricStatus(reading.temperature, recipeForm.minTemp, recipeForm.maxTemp)}
              />
            }
            accent="rose"
          />
          <KpiCard
            title="DHT22/SHT31 Humidity"
            value={reading.humidity}
            unit="%"
            icon={Droplets}
            status={getMetricStatus(reading.humidity, recipeForm.minHumidity, recipeForm.maxHumidity, 10)}
            rangeText={`${t('greenhouse.recommendedRange')}: ${recipeForm.minHumidity}–${recipeForm.maxHumidity}%`}
            updatedAt={`${t('greenhouse.lastUpdated')}: ${new Date(reading.timestamp).toLocaleTimeString()}`}
            accent="sky"
          />
          <KpiCard
            title="BH1750 Light Intensity"
            value={reading.lightIntensity}
            unit="lux"
            icon={Sun}
            status={getMetricStatus(reading.lightIntensity, recipeForm.minLight, recipeForm.maxLight, 250)}
            rangeText={`${t('greenhouse.recommendedRange')}: ${recipeForm.minLight}–${recipeForm.maxLight} lux`}
            updatedAt={`${t('greenhouse.lastUpdated')}: ${new Date(reading.timestamp).toLocaleTimeString()}`}
            accent="amber"
          />
          <KpiCard
            title="Capacitive Soil Moisture"
            value={reading.soilMoisture}
            unit="%"
            icon={Sprout}
            status={getMetricStatus(reading.soilMoisture, recipeForm.minSoilMoisture, recipeForm.maxSoilMoisture, 10)}
            rangeText={`${t('greenhouse.recommendedRange')}: ${recipeForm.minSoilMoisture}–${recipeForm.maxSoilMoisture}%`}
            updatedAt={`${t('greenhouse.lastUpdated')}: ${new Date(reading.timestamp).toLocaleTimeString()}`}
            visual={<AnimatedWaterGauge isOn={actuators.waterPump === 'ON'} level={reading.soilMoisture} height={48} />}
            accent="emerald"
          />
        </div>
      </section>

      {/* B. Automatic & Manual Device Control */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-extrabold text-slate-900">B. {t('greenhouse.deviceControl')}</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {[
            { key: 'exhaustFan', name: t('dashboard.exhaustFan'), desc: 'Temperature & Ventilation Control' },
            { key: 'waterPump', name: t('dashboard.waterPump'), desc: 'Soil Moisture & Drip Irrigation' },
            { key: 'growLight', name: t('dashboard.growLight'), desc: 'Photosynthesis Light Boost' },
          ].map(({ key, name, desc }) => {
            const state = actuators[key] || 'OFF';
            const isOn = state === 'ON';
            const pending = Boolean(pendingMap[key]);
            return (
              <div key={key} className="rounded-2xl border-2 border-slate-200 p-5">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    {key === 'exhaustFan' && (
                      <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${isOn ? 'bg-emerald-700 text-white' : 'bg-slate-100 text-slate-700'}`}>
                        <AnimatedFanSvg isOn={isOn} size={34} />
                      </div>
                    )}
                    {key === 'waterPump' && (
                      <AnimatedWaterGauge isOn={isOn} level={reading.soilMoisture} height={48} />
                    )}
                    {key === 'growLight' && (
                      <AnimatedGrowLight isOn={isOn}>
                        <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${isOn ? 'bg-amber-500 text-white' : 'bg-slate-100 text-slate-700'}`}>
                          <Lightbulb className="h-6 w-6" />
                        </div>
                      </AnimatedGrowLight>
                    )}
                    <div>
                      <h3 className="font-extrabold text-slate-900">{name}</h3>
                      <p className="text-xs text-slate-500">{desc}</p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <StatusBadge
                    status={pending ? 'PENDING_ACK' : 'CONFIRMED'}
                    label={pending ? t('dashboard.pendingAck') : state === 'ON' ? t('dashboard.confirmedOn') : t('dashboard.confirmedOff')}
                  />
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => sendActuator(key, 'ON')}
                    className={`rounded-xl py-3 font-extrabold transition ${
                      state === 'ON' ? 'bg-emerald-700 text-white' : 'border border-emerald-700 text-emerald-800 hover:bg-emerald-50'
                    }`}
                  >
                    Turn ON
                  </motion.button>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => sendActuator(key, 'OFF')}
                    className={`rounded-xl py-3 font-extrabold transition ${
                      state === 'OFF' ? 'bg-slate-800 text-white' : 'border border-slate-300 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    Turn OFF
                  </motion.button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Recent Device Commands Queue */}
        {commands.length > 0 && (
          <div className="mt-5 rounded-xl bg-slate-50 p-4">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Separate Command Queue (`device_commands` collection)
            </h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {commands.slice(0, 5).map((c) => (
                <span key={c.id} className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700">
                  {c.actuator} → {c.desiredState} ({c.status})
                </span>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* C. My Crop Settings (Crop Recipe Management) */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-extrabold text-slate-900">C. {t('greenhouse.cropSettings')}</h2>
        <form onSubmit={handleSaveRecipe} className="mt-4 space-y-5">
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-sm font-bold text-slate-700">{t('greenhouse.cropType')}</label>
              <select
                value={recipeForm.crop}
                onChange={(e) => setRecipeForm({ ...recipeForm, crop: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-3 text-sm font-bold"
              >
                {CROPS.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700">{t('greenhouse.growthStage')}</label>
              <select
                value={recipeForm.growthStage}
                onChange={(e) => setRecipeForm({ ...recipeForm, growthStage: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-3 text-sm font-bold"
              >
                {STAGES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div className="flex items-end">
              <label className="flex w-full cursor-pointer items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
                <span className="text-sm font-extrabold text-emerald-950">{t('greenhouse.autoClimate')}</span>
                <input
                  type="checkbox"
                  checked={recipeForm.autoControl}
                  onChange={(e) => setRecipeForm({ ...recipeForm, autoControl: e.target.checked })}
                  className="h-5 w-5 accent-emerald-700"
                />
              </label>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl bg-slate-50 p-3">
              <label className="text-xs font-extrabold text-slate-600">Temperature Min / Max (°C)</label>
              <div className="mt-2 flex gap-2">
                <input type="number" value={recipeForm.minTemp} onChange={(e) => setRecipeForm({ ...recipeForm, minTemp: Number(e.target.value) })} className="w-1/2 rounded-lg border border-slate-300 px-2 py-2 font-bold" />
                <input type="number" value={recipeForm.maxTemp} onChange={(e) => setRecipeForm({ ...recipeForm, maxTemp: Number(e.target.value) })} className="w-1/2 rounded-lg border border-slate-300 px-2 py-2 font-bold" />
              </div>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <label className="text-xs font-extrabold text-slate-600">Humidity Min / Max (%)</label>
              <div className="mt-2 flex gap-2">
                <input type="number" value={recipeForm.minHumidity} onChange={(e) => setRecipeForm({ ...recipeForm, minHumidity: Number(e.target.value) })} className="w-1/2 rounded-lg border border-slate-300 px-2 py-2 font-bold" />
                <input type="number" value={recipeForm.maxHumidity} onChange={(e) => setRecipeForm({ ...recipeForm, maxHumidity: Number(e.target.value) })} className="w-1/2 rounded-lg border border-slate-300 px-2 py-2 font-bold" />
              </div>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <label className="text-xs font-extrabold text-slate-600">Light Min / Max (lux)</label>
              <div className="mt-2 flex gap-2">
                <input type="number" value={recipeForm.minLight} onChange={(e) => setRecipeForm({ ...recipeForm, minLight: Number(e.target.value) })} className="w-1/2 rounded-lg border border-slate-300 px-2 py-2 font-bold" />
                <input type="number" value={recipeForm.maxLight} onChange={(e) => setRecipeForm({ ...recipeForm, maxLight: Number(e.target.value) })} className="w-1/2 rounded-lg border border-slate-300 px-2 py-2 font-bold" />
              </div>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <label className="text-xs font-extrabold text-slate-600">Soil Moisture Min / Max (%)</label>
              <div className="mt-2 flex gap-2">
                <input type="number" value={recipeForm.minSoilMoisture} onChange={(e) => setRecipeForm({ ...recipeForm, minSoilMoisture: Number(e.target.value) })} className="w-1/2 rounded-lg border border-slate-300 px-2 py-2 font-bold" />
                <input type="number" value={recipeForm.maxSoilMoisture} onChange={(e) => setRecipeForm({ ...recipeForm, maxSoilMoisture: Number(e.target.value) })} className="w-1/2 rounded-lg border border-slate-300 px-2 py-2 font-bold" />
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-2xl bg-emerald-700 px-6 py-4 text-base font-extrabold text-white shadow hover:bg-emerald-800"
          >
            <Save className="h-5 w-5" />
            {t('greenhouse.saveRecipe')}
          </button>
        </form>
      </section>
    </div>
  );
}
