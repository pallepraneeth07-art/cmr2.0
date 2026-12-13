import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Sprout, Cpu, Thermometer, Droplets, Sun } from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import { api } from '../services/api';

export default function NurseryPage() {
  const { t } = useTranslation();
  const [zones, setZones] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', crop: 'Tomato', growthStage: 'Seedling', deviceId: '' });

  const loadZones = async () => {
    const res = await api.listNurseryZones();
    setZones(res.zones || []);
  };

  useEffect(() => {
    loadZones();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    await api.createNurseryZone(form);
    setForm({ name: '', crop: 'Tomato', growthStage: 'Seedling', deviceId: '' });
    setShowForm(false);
    loadZones();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">{t('nursery.title')}</h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage distinct nursery growing zones, each linked to its own ESP32 sensor node and crop recipe.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm(!showForm)}
          className="inline-flex items-center gap-2 rounded-2xl bg-emerald-700 px-5 py-3 text-sm font-extrabold text-white shadow hover:bg-emerald-800"
        >
          <Plus className="h-5 w-5" />
          {t('nursery.addZone')}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="rounded-2xl border-2 border-emerald-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-extrabold text-slate-900">{t('nursery.addZone')}</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <input
              type="text"
              required
              placeholder="Zone 5: Marigold"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="rounded-xl border border-slate-300 px-4 py-3 text-sm font-bold"
            />
            <input
              type="text"
              required
              placeholder="Crop (e.g., Marigold)"
              value={form.crop}
              onChange={(e) => setForm({ ...form, crop: e.target.value })}
              className="rounded-xl border border-slate-300 px-4 py-3 text-sm font-bold"
            />
            <select
              value={form.growthStage}
              onChange={(e) => setForm({ ...form, growthStage: e.target.value })}
              className="rounded-xl border border-slate-300 px-4 py-3 text-sm font-bold"
            >
              <option>Seedling</option>
              <option>Vegetative</option>
              <option>Flowering</option>
              <option>Fruiting</option>
            </select>
            <input
              type="text"
              placeholder="ESP32-GH-005"
              value={form.deviceId}
              onChange={(e) => setForm({ ...form, deviceId: e.target.value })}
              className="rounded-xl border border-slate-300 px-4 py-3 font-mono text-sm font-bold"
            />
          </div>
          <div className="mt-4 flex gap-3">
            <button type="submit" className="rounded-xl bg-emerald-700 px-6 py-3 text-sm font-extrabold text-white">
              Save Zone
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-bold">
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        {zones.map((z) => (
          <div key={z.id} className="rounded-2xl border-2 border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-xl font-extrabold text-slate-900">{z.name}</h3>
                <p className="mt-1 flex items-center gap-2 text-xs font-bold text-slate-500">
                  <Cpu className="h-4 w-4 text-emerald-700" />
                  {t('nursery.linkedSensor')}: <span className="font-mono text-slate-800">{z.deviceId}</span>
                </p>
              </div>
              <StatusBadge status={z.status || 'Normal'} />
            </div>

            <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-extrabold text-emerald-900">
              <Sprout className="h-4 w-4" />
              {z.crop} • {z.growthStage}
            </div>

            <div className="mt-4 grid grid-cols-4 gap-2 text-center">
              <div className="rounded-xl bg-rose-50 p-3">
                <Thermometer className="mx-auto h-4 w-4 text-rose-700" />
                <div className="mt-1 text-base font-extrabold text-slate-900">{z.temperature}°C</div>
                <div className="text-[11px] text-slate-500">Temp</div>
              </div>
              <div className="rounded-xl bg-sky-50 p-3">
                <Droplets className="mx-auto h-4 w-4 text-sky-700" />
                <div className="mt-1 text-base font-extrabold text-slate-900">{z.humidity}%</div>
                <div className="text-[11px] text-slate-500">Humidity</div>
              </div>
              <div className="rounded-xl bg-emerald-50 p-3">
                <Sprout className="mx-auto h-4 w-4 text-emerald-700" />
                <div className="mt-1 text-base font-extrabold text-slate-900">{z.soilMoisture}%</div>
                <div className="text-[11px] text-slate-500">Soil</div>
              </div>
              <div className="rounded-xl bg-amber-50 p-3">
                <Sun className="mx-auto h-4 w-4 text-amber-700" />
                <div className="mt-1 text-base font-extrabold text-slate-900">{z.lightIntensity} lux</div>
                <div className="text-[11px] text-slate-500">Light</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
