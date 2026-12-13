import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Sprout, MapPin, Mic, LogIn, UserPlus, Sparkles, Compass, CheckCircle2 } from 'lucide-react';
import { INDIAN_LANGUAGES, detectStateLanguageFromCoords, getLanguageMeta } from '../locales/languages';
import { useAuth } from '../context/AuthContext';
import OnboardingWizard from '../components/OnboardingWizard';
import VoiceAssistant from '../components/VoiceAssistant';

export default function WelcomePage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { loginWithRoleDemo } = useAuth();

  const [geoSuggestion, setGeoSuggestion] = useState(null);
  const [geoMessage, setGeoMessage] = useState('');
  const [showWizard, setShowWizard] = useState(false);
  const [voiceOpen, setVoiceOpen] = useState(false);

  const activeMeta = getLanguageMeta(i18n.language);

  const handleLanguageSelect = (code) => {
    i18n.changeLanguage(code);
  };

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      setGeoMessage('Geolocation unavailable — defaulting to English.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const detected = detectStateLanguageFromCoords(pos.coords.latitude, pos.coords.longitude);
        const langMeta = getLanguageMeta(detected.langCode);
        setGeoSuggestion({ state: detected.state, lang: langMeta });
        setGeoMessage('');
      },
      () => {
        // Never forced — gracefully default to English if denied
        setGeoMessage('Location permission denied — continuing in English (or choose manually below).');
      },
      { timeout: 5000 }
    );
  };

  const handleInstantDemo = async () => {
    await loginWithRoleDemo('Farmer', i18n.language);
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 via-white to-slate-50">
      {/* Top Header */}
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-700 text-white shadow-md">
            <Sprout className="h-7 w-7" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-slate-900 sm:text-2xl">{t('appName')}</h1>
            <p className="text-xs font-medium text-emerald-800">{t('tagline')}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleInstantDemo}
          className="hidden items-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-extrabold text-slate-950 shadow hover:bg-amber-400 sm:flex"
        >
          <Sparkles className="h-4 w-4" />
          {t('welcome.demoAccess')}
        </button>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-20 pt-4">
        {/* Hero Section */}
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-4 py-1.5 text-xs font-extrabold text-emerald-900">
              <Sprout className="h-4 w-4" />
              Smart Greenhouse + Cold Chain IoT
            </span>
            <h2 className="mt-4 text-3xl font-extrabold leading-tight text-slate-900 sm:text-5xl">
              {t('welcome.heroTitle')}
            </h2>
            <p className="mt-4 text-base text-slate-600 sm:text-lg">{t('welcome.heroSubtitle')}</p>

            {/* Primary Accessible Large Action Buttons */}
            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="flex items-center justify-center gap-3 rounded-2xl bg-emerald-700 px-6 py-4 text-lg font-extrabold text-white shadow-lg transition hover:bg-emerald-800"
              >
                <LogIn className="h-6 w-6" />
                {t('welcome.loginBtn')}
              </button>

              <button
                type="button"
                onClick={() => navigate('/register')}
                className="flex items-center justify-center gap-3 rounded-2xl border-2 border-emerald-700 bg-white px-6 py-4 text-lg font-extrabold text-emerald-800 shadow-sm transition hover:bg-emerald-50"
              >
                <UserPlus className="h-6 w-6" />
                {t('welcome.registerBtn')}
              </button>

              <button
                type="button"
                onClick={() => setVoiceOpen(true)}
                className="flex items-center justify-center gap-3 rounded-2xl bg-sky-700 px-6 py-4 text-lg font-extrabold text-white shadow-md transition hover:bg-sky-800"
              >
                <Mic className="h-6 w-6" />
                {t('welcome.voiceBtn')}
              </button>

              <button
                type="button"
                onClick={() => setShowWizard(true)}
                className="flex items-center justify-center gap-3 rounded-2xl bg-amber-400 px-6 py-4 text-lg font-extrabold text-slate-950 shadow-md transition hover:bg-amber-300"
              >
                <Compass className="h-6 w-6" />
                {t('welcome.wizardBtn')}
              </button>
            </div>

            <button
              type="button"
              onClick={handleInstantDemo}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border border-amber-300 bg-amber-50 py-3 text-sm font-extrabold text-amber-900 hover:bg-amber-100 sm:hidden"
            >
              <Sparkles className="h-4 w-4" />
              {t('welcome.demoAccess')}
            </button>
          </div>

          {/* Language Selector + Live Preview Card */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border-2 border-emerald-200 bg-white p-6 shadow-xl">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-lg font-extrabold text-slate-900">{t('welcome.selectLanguage')}</h3>
                <button
                  type="button"
                  onClick={handleDetectLocation}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-extrabold text-emerald-800 hover:bg-emerald-100"
                >
                  <MapPin className="h-4 w-4" />
                  {t('welcome.detectLocation')}
                </button>
              </div>

              {/* Optional Geolocation Suggestion Banner */}
              {geoSuggestion && (
                <div className="mt-3 flex items-center justify-between rounded-2xl border border-sky-200 bg-sky-50 p-3">
                  <div className="text-xs font-bold text-sky-900">
                    {t('welcome.locationSuggestion', { state: geoSuggestion.state })}{' '}
                    <span className="underline">{geoSuggestion.lang.nativeName}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleLanguageSelect(geoSuggestion.lang.code)}
                    className="rounded-lg bg-sky-700 px-3 py-1.5 text-xs font-bold text-white"
                  >
                    {t('welcome.confirmLanguage', { language: geoSuggestion.lang.nativeName })}
                  </button>
                </div>
              )}

              {geoMessage && <p className="mt-2 text-xs font-medium text-slate-500">{geoMessage}</p>}

              {/* Live Sensor Preview Card */}
              <div className="mt-4 rounded-2xl bg-slate-900 p-4 text-white">
                <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                  {t('welcome.livePreview')}
                </div>
                <div className="mt-1.5 text-lg font-extrabold">{activeMeta.previewText}</div>
              </div>

              {/* Quick Language Buttons */}
              <div className="mt-4 grid grid-cols-3 gap-2">
                {INDIAN_LANGUAGES.slice(0, 9).map((lang) => (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => handleLanguageSelect(lang.code)}
                    className={`flex items-center justify-between rounded-xl border-2 px-3 py-2.5 text-left transition ${
                      i18n.language === lang.code
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                        : 'border-slate-200 hover:border-emerald-300'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-extrabold">{lang.nativeName}</div>
                      <div className="text-[11px] text-slate-500">{lang.name}</div>
                    </div>
                    {i18n.language === lang.code && <CheckCircle2 className="h-4 w-4 text-emerald-700" />}
                  </button>
                ))}
              </div>

              {/* All 22 Scheduled Languages Dropdown */}
              <div className="mt-4">
                <label className="block text-xs font-bold text-slate-600">All 22 Indian Scheduled Languages + English</label>
                <select
                  value={i18n.language}
                  onChange={(e) => handleLanguageSelect(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-3 text-sm font-bold text-slate-900"
                >
                  {INDIAN_LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.nativeName} – {l.name} {l.dir === 'rtl' ? '(RTL)' : ''}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>
      </main>

      {showWizard && <OnboardingWizard onClose={() => setShowWizard(false)} />}
      <VoiceAssistant externalOpen={voiceOpen} onCloseExternal={() => setVoiceOpen(false)} />
    </div>
  );
}
