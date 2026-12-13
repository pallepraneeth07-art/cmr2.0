import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Eye, EyeOff, Sprout, Sparkles, ArrowLeft, KeyRound } from 'lucide-react';
import { INDIAN_LANGUAGES } from '../locales/languages';
import { ROLES, useAuth } from '../context/AuthContext';
import { api } from '../services/api';

export default function AuthPage({ mode = 'login' }) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { loginWithCredentials, registerAccount, loginWithRoleDemo, demoMode, toggleDemoMode } = useAuth();

  const isRegister = mode === 'register';

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+919876543210');
  const [password, setPassword] = useState('farmer123');
  const [confirmPassword, setConfirmPassword] = useState('farmer123');
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState('Farmer');
  const [language, setLanguage] = useState(i18n.language || 'en');
  const [forgotMessage, setForgotMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (isRegister && password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      i18n.changeLanguage(language);
      if (isRegister) {
        await registerAccount({ name, phone, role, language });
      } else {
        await loginWithCredentials({ phone, role });
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    await api.requestOtp(phone);
    setForgotMessage(t('auth.resetSent'));
  };

  const handleQuickDemo = async (selectedRole) => {
    setLoading(true);
    try {
      await loginWithRoleDemo(selectedRole, language);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8">
      <div className="mx-auto max-w-xl">
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-bold text-emerald-800 hover:underline">
          <ArrowLeft className="h-4 w-4" />
          Back to Welcome & Language Selection
        </Link>

        <div className="mt-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-xl sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-700 text-white">
              <Sprout className="h-7 w-7" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">
                {isRegister ? t('auth.registerTitle') : t('auth.loginTitle')}
              </h1>
              <p className="text-xs font-medium text-slate-500">AgriSmart 360 Role-Based Access</p>
            </div>
          </div>

          {/* Demo Mode / Seed Sample Data Toggle */}
          <div className="mt-5 flex items-center justify-between rounded-2xl border border-amber-200 bg-amber-50 p-4">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-amber-700" />
              <span className="text-sm font-bold text-amber-950">{t('auth.demoModeToggle')}</span>
            </div>
            <input
              type="checkbox"
              checked={demoMode}
              onChange={(e) => toggleDemoMode(e.target.checked)}
              className="h-5 w-5 accent-amber-600"
            />
          </div>

          {error && (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm font-bold text-rose-800">
              {error}
            </div>
          )}

          {forgotMessage && (
            <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-bold text-emerald-800">
              {forgotMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {isRegister && (
              <div>
                <label className="block text-sm font-bold text-slate-700">{t('auth.fullName')}</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ramesh Reddy"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3 text-base"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-bold text-slate-700">{t('auth.mobileNumber')}</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3 text-base font-semibold"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700">{t('auth.password')}</label>
              <div className="relative mt-1">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 pr-12 text-base"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            {isRegister && (
              <div>
                <label className="block text-sm font-bold text-slate-700">{t('auth.confirmPassword')}</label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3 text-base"
                />
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-bold text-slate-700">{t('auth.preferredLanguage')}</label>
                <select
                  value={language}
                  onChange={(e) => {
                    setLanguage(e.target.value);
                    i18n.changeLanguage(e.target.value);
                  }}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-3 text-sm font-bold"
                >
                  {INDIAN_LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.nativeName} ({l.name})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700">{t('auth.selectRole')}</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-3 text-sm font-bold"
                >
                  {ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {!isRegister && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:underline"
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  {t('auth.forgotPassword')}
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-2xl bg-emerald-700 py-4 text-lg font-extrabold text-white shadow-lg hover:bg-emerald-800"
            >
              {loading ? 'Please wait...' : isRegister ? t('auth.createAccount') : t('auth.signIn')}
            </button>
          </form>

          {/* One-Tap Demo Role Sign-In */}
          {demoMode && (
            <div className="mt-6 border-t border-slate-100 pt-5">
              <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                {t('auth.quickDemoLogin')}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {ROLES.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => handleQuickDemo(r)}
                    className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-extrabold text-emerald-900 hover:bg-emerald-100"
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-6 text-center text-sm font-medium text-slate-600">
            {isRegister ? (
              <>
                Already registered?{' '}
                <Link to="/login" className="font-extrabold text-emerald-700 hover:underline">
                  Sign In
                </Link>
              </>
            ) : (
              <>
                New to AgriSmart 360?{' '}
                <Link to="/register" className="font-extrabold text-emerald-700 hover:underline">
                  Create Account
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
