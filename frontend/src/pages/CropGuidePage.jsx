import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Search, Droplets, Thermometer, Sun, CheckCircle2, ArrowRight, Sparkles } from 'lucide-react';
import { CROP_CARE_DATA, CROP_CATEGORIES, GROWTH_STAGES } from '../data/cropCareData';
import { api } from '../services/api';

export default function CropGuidePage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [selectedStages, setSelectedStages] = useState({});
  const [applyingId, setApplyingId] = useState(null);
  const [appliedBanner, setAppliedBanner] = useState('');

  const lang = ['en', 'te', 'hi'].includes(i18n.language) ? i18n.language : 'en';

  const filteredCrops = CROP_CARE_DATA.filter((crop) => {
    const matchesCat = category === 'All' || crop.category === category;
    const cropName = `${crop.names.en} ${crop.names.te} ${crop.names.hi}`.toLowerCase();
    const matchesSearch = !search.trim() || cropName.includes(search.toLowerCase().trim());
    return matchesCat && matchesSearch;
  });

  const getStage = (cropId) => selectedStages[cropId] || 'Vegetative';

  const handleApplyToGreenhouse = async (crop) => {
    const stage = getStage(crop.id);
    const reqs = crop.stages[stage];
    setApplyingId(crop.id);

    const recipePayload = {
      crop: crop.cropKey,
      growthStage: stage,
      minTemp: reqs.nightMin,
      maxTemp: reqs.dayMax,
      minHumidity: crop.minHumidity,
      maxHumidity: crop.maxHumidity,
      minLight: reqs.minLight,
      maxLight: reqs.maxLight,
      minSoilMoisture: reqs.minSoil,
      maxSoilMoisture: reqs.maxSoil,
      autoControl: true,
    };

    try {
      await api.updateGreenhouseRecipe('gh_1', recipePayload);
      localStorage.setItem('agrismart_applied_recipe', JSON.stringify(recipePayload));
      setAppliedBanner(
        t('cropGuide.appliedMsg', {
          crop: crop.names[lang] || crop.names.en,
          stage: t(`cropGuide.stages.${stage}`),
        })
      );
    } finally {
      setApplyingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
              <BookOpen className="h-7 w-7" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">{t('cropGuide.title')}</h1>
              <p className="mt-0.5 text-sm text-slate-600">{t('cropGuide.subtitle')}</p>
            </div>
          </div>

          <div className="relative w-full sm:w-80">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('cropGuide.searchPlaceholder')}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 py-3 pl-10 pr-4 text-sm font-semibold focus:border-emerald-600 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {/* Category Pills */}
        <div className="mt-5 flex flex-wrap gap-2">
          {CROP_CATEGORIES.map((cat) => (
            <motion.button
              key={cat}
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => setCategory(cat)}
              className={`rounded-xl px-4 py-2 text-xs font-extrabold transition ${
                category === cat
                  ? 'bg-emerald-700 text-white shadow'
                  : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-emerald-50'
              }`}
            >
              {t(`cropGuide.categories.${cat}`)}
            </motion.button>
          ))}
        </div>
      </div>

      {/* Applied Banner */}
      <AnimatePresence>
        {appliedBanner && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-emerald-400 bg-emerald-50 p-4"
          >
            <div className="flex items-center gap-2 text-sm font-extrabold text-emerald-950">
              <CheckCircle2 className="h-5 w-5 text-emerald-700" />
              <span>{appliedBanner}</span>
            </div>
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => navigate('/greenhouse')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-extrabold text-white hover:bg-emerald-800"
            >
              <span>{t('cropGuide.openGreenhouse')}</span>
              <ArrowRight className="h-4 w-4" />
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Crop Cards Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {filteredCrops.map((crop, index) => {
          const activeStage = getStage(crop.id);
          const stageData = crop.stages[activeStage];

          return (
            <motion.div
              key={crop.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, delay: index * 0.04 }}
              className="flex flex-col justify-between rounded-3xl border-2 border-slate-200 bg-white p-6 shadow-sm transition hover:border-emerald-300 hover:shadow-md"
            >
              <div>
                {/* Card Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-13 w-13 items-center justify-center rounded-2xl bg-emerald-50 text-3xl">
                      {crop.emoji}
                    </span>
                    <div>
                      <h2 className="text-xl font-extrabold text-slate-900">
                        {crop.names[lang] || crop.names.en}
                      </h2>
                      <span className="inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
                        {t(`cropGuide.categories.${crop.category}`)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Growth Stage Selector */}
                <div className="mt-4 grid grid-cols-4 gap-1.5 rounded-2xl bg-slate-100 p-1.5">
                  {GROWTH_STAGES.map((st) => (
                    <motion.button
                      key={st}
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() => setSelectedStages((prev) => ({ ...prev, [crop.id]: st }))}
                      className={`rounded-xl px-2 py-2 text-xs font-extrabold transition ${
                        activeStage === st
                          ? 'bg-emerald-700 text-white shadow-sm'
                          : 'text-slate-600 hover:bg-white'
                      }`}
                    >
                      {t(`cropGuide.stages.${st}`)}
                    </motion.button>
                  ))}
                </div>

                {/* 3 Requirement Blocks */}
                <motion.div
                  key={`${crop.id}-${activeStage}`}
                  initial={{ opacity: 0.4, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className="mt-4 space-y-3"
                >
                  {/* 1. Water & Soil Moisture */}
                  <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-sm font-extrabold text-sky-950">
                        <Droplets className="h-4 w-4 text-sky-700" />
                        <span>{t('cropGuide.waterSection')}</span>
                      </div>
                      <span className="rounded-full bg-white px-3 py-0.5 text-xs font-extrabold text-sky-900">
                        {stageData.minSoil}–{stageData.maxSoil}%
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs font-bold text-slate-800">
                      {stageData.watering[lang] || stageData.watering.en}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-600">
                      {crop.waterTips[lang] || crop.waterTips.en}
                    </p>
                  </div>

                  {/* 2. Temperature Range */}
                  <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-sm font-extrabold text-rose-950">
                        <Thermometer className="h-4 w-4 text-rose-700" />
                        <span>{t('cropGuide.tempSection')}</span>
                      </div>
                      <span className="rounded-full bg-white px-3 py-0.5 text-xs font-extrabold text-rose-900">
                        {t('cropGuide.dayTemp')}: {stageData.dayMin}–{stageData.dayMax}°C | {t('cropGuide.nightTemp')}: {stageData.nightMin}–{stageData.nightMax}°C
                      </span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-3 text-xs font-bold text-slate-700">
                      <span className="rounded-lg bg-white/90 px-2.5 py-1 text-rose-800">
                        {t('cropGuide.heatLimit')}: &gt; {stageData.heatStress}°C
                      </span>
                      <span className="rounded-lg bg-white/90 px-2.5 py-1 text-sky-800">
                        {t('cropGuide.coldLimit')}: &lt; {stageData.coldStress}°C
                      </span>
                    </div>
                  </div>

                  {/* 3. Light Requirements */}
                  <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-sm font-extrabold text-amber-950">
                        <Sun className="h-4 w-4 text-amber-700" />
                        <span>{t('cropGuide.lightSection')}</span>
                      </div>
                      <span className="rounded-full bg-white px-3 py-0.5 text-xs font-extrabold text-amber-900">
                        {stageData.minLight}–{stageData.maxLight} lux • {stageData.hrsPerDay}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs font-bold text-slate-800">
                      {stageData.shade[lang] || stageData.shade.en}
                    </p>
                  </div>
                </motion.div>
              </div>

              {/* One-Click Apply to My Greenhouse */}
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                disabled={applyingId === crop.id}
                onClick={() => handleApplyToGreenhouse(crop)}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-700 py-3.5 text-sm font-extrabold text-white shadow hover:bg-emerald-800 disabled:opacity-60"
              >
                <Sparkles className="h-4 w-4" />
                <span>{applyingId === crop.id ? 'Applying...' : t('cropGuide.applyBtn')}</span>
              </motion.button>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
