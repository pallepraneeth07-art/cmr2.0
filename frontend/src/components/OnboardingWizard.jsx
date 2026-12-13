import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { CheckCircle2, ArrowRight, ArrowLeft, Smartphone, ShieldCheck, Sprout, Cpu, Wrench, X } from 'lucide-react';
import { INDIAN_LANGUAGES } from '../locales/languages';
import { ROLES, useAuth } from '../context/AuthContext';
import { api } from '../services/api';

const STEPS = [
  'Language',
  'Role',
  'Mobile Number',
  'OTP Verification',
  'Farm / Nursery Setup',
  'Device Registration',
];

export default function OnboardingWizard({ onClose }) {
  const { i18n } = useTranslation();
  const navigate = useNavigate();
  const { registerAccount } = useAuth();

  const [step, setStep] = useState(0);
  const [language, setLanguage] = useState(i18n.language || 'en');
  const [role, setRole] = useState('Farmer');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+919876543210');
  const [otp, setOtp] = useState('123456');
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [farmName, setFarmName] = useState('Green Valley Polyhouse');
  const [stateName, setStateName] = useState('Telangana');
  const [deviceId, setDeviceId] = useState('ESP32-GH-108');
  const [offlineTechnicianMode, setOfflineTechnicianMode] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSendOtp = async () => {
    setError('');
    await api.requestOtp(phone);
    setOtpSent(true);
  };

  const handleVerifyOtp = async () => {
    setError('');
    const res = await api.verifyOtp(phone, otp);
    if (res.verified) {
      setOtpVerified(true);
      setStep(4);
    } else {
      setError('Invalid OTP. Use 123456 in Demo Mode.');
    }
  };

  const handleFinish = async () => {
    setLoading(true);
    setError('');
    try {
      await registerAccount({
        name: name || `AgriSmart ${role}`,
        phone,
        role,
        language,
        state: stateName,
        farmName,
        deviceId: offlineTechnicianMode ? '' : deviceId,
      });
      i18n.changeLanguage(language);
      onClose();
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 16 }}
        transition={{ type: 'spring', stiffness: 260, damping: 24 }}
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8"
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-800">
              Step {step + 1} of 6: {STEPS[step]}
            </span>
            <h2 className="mt-2 text-2xl font-extrabold text-slate-900">Guided Onboarding Wizard</h2>
          </div>
          <button type="button" onClick={onClose} className="rounded-xl p-2 text-slate-500 hover:bg-slate-100">
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="mt-4 grid grid-cols-6 gap-2">
          {STEPS.map((s, idx) => (
            <div
              key={s}
              className={`h-2 rounded-full ${idx <= step ? 'bg-emerald-600' : 'bg-slate-200'}`}
            />
          ))}
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm font-semibold text-rose-800">
            {error}
          </div>
        )}

        {/* Step Content */}
        <div className="mt-6 min-h-[240px]">
          {step === 0 && (
            <div>
              <h3 className="text-lg font-bold text-slate-800">1. Choose Your Preferred Language</h3>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {INDIAN_LANGUAGES.slice(0, 9).map((lang) => (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => {
                      setLanguage(lang.code);
                      i18n.changeLanguage(lang.code);
                    }}
                    className={`rounded-2xl border-2 p-3 text-left transition ${
                      language === lang.code
                        ? 'border-emerald-600 bg-emerald-50 font-bold text-emerald-900'
                        : 'border-slate-200 hover:border-emerald-300'
                    }`}
                  >
                    <div className="text-base">{lang.nativeName}</div>
                    <div className="text-xs text-slate-500">{lang.name}</div>
                  </button>
                ))}
              </div>
              <select
                value={language}
                onChange={(e) => {
                  setLanguage(e.target.value);
                  i18n.changeLanguage(e.target.value);
                }}
                className="mt-4 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm font-semibold"
              >
                {INDIAN_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.nativeName} ({l.name})
                  </option>
                ))}
              </select>
            </div>
          )}

          {step === 1 && (
            <div>
              <h3 className="text-lg font-bold text-slate-800">2. Select Your Role</h3>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {ROLES.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRole(r)}
                    className={`flex items-center justify-between rounded-2xl border-2 p-4 text-left font-bold transition ${
                      role === r ? 'border-emerald-600 bg-emerald-50 text-emerald-900' : 'border-slate-200 hover:border-emerald-300'
                    }`}
                  >
                    <span>{r}</span>
                    {role === r && <CheckCircle2 className="h-5 w-5 text-emerald-700" />}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-lg font-bold text-slate-800">
                <Smartphone className="h-5 w-5 text-emerald-700" />
                <h3>3. Enter Your Name & Mobile Number</h3>
              </div>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your Full Name (e.g., Ramesh Reddy)"
                className="w-full rounded-xl border border-slate-300 px-4 py-3.5 text-base"
              />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full rounded-xl border border-slate-300 px-4 py-3.5 text-base font-semibold"
              />
              <button
                type="button"
                onClick={handleSendOtp}
                className="rounded-xl bg-emerald-700 px-5 py-3 font-bold text-white hover:bg-emerald-800"
              >
                {otpSent ? 'Resend OTP' : 'Send Verification OTP'}
              </button>
              {otpSent && <p className="text-sm font-semibold text-emerald-700">OTP sent! Demo code: 123456</p>}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-lg font-bold text-slate-800">
                <ShieldCheck className="h-5 w-5 text-emerald-700" />
                <h3>4. OTP Verification</h3>
              </div>
              <p className="text-sm text-slate-600">Enter the 6-digit OTP sent to {phone} (Demo OTP: <strong>123456</strong>).</p>
              <input
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="w-full rounded-xl border-2 border-slate-300 px-4 py-3.5 text-center text-2xl font-extrabold tracking-widest"
              />
              <button
                type="button"
                onClick={handleVerifyOtp}
                className="w-full rounded-xl bg-emerald-700 py-3.5 font-bold text-white hover:bg-emerald-800"
              >
                {otpVerified ? 'OTP Verified ✓' : 'Verify OTP & Continue'}
              </button>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-lg font-bold text-slate-800">
                <Sprout className="h-5 w-5 text-emerald-700" />
                <h3>5. Farm / Nursery Setup</h3>
              </div>
              <label className="block text-sm font-bold text-slate-700">Farm or Nursery Name</label>
              <input
                type="text"
                value={farmName}
                onChange={(e) => setFarmName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-4 py-3.5 text-base"
              />
              <label className="block text-sm font-bold text-slate-700">State / District</label>
              <input
                type="text"
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-4 py-3.5 text-base"
              />
            </div>
          )}

          {step === 5 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-lg font-bold text-slate-800">
                <Cpu className="h-5 w-5 text-emerald-700" />
                <h3>6. Device ID Registration</h3>
              </div>
              <label className="flex cursor-pointer items-center gap-3 rounded-2xl border-2 border-amber-200 bg-amber-50 p-4">
                <input
                  type="checkbox"
                  checked={offlineTechnicianMode}
                  onChange={(e) => setOfflineTechnicianMode(e.target.checked)}
                  className="h-5 w-5 accent-amber-600"
                />
                <div>
                  <div className="flex items-center gap-1.5 font-bold text-amber-900">
                    <Wrench className="h-4 w-4" />
                    Offline Technician Setup Mode
                  </div>
                  <p className="text-xs text-amber-800">
                    No hardware ID handy? Skip binding now and let a field technician pair the ESP32 later.
                  </p>
                </div>
              </label>

              {!offlineTechnicianMode && (
                <div>
                  <label className="block text-sm font-bold text-slate-700">ESP32 Hardware Device ID</label>
                  <input
                    type="text"
                    value={deviceId}
                    onChange={(e) => setDeviceId(e.target.value)}
                    placeholder="ESP32-GH-001"
                    className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3.5 font-mono text-base font-bold"
                  />
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Buttons */}
        <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            className="flex items-center gap-2 rounded-xl border border-slate-300 px-5 py-3 font-bold text-slate-700 disabled:opacity-40"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </motion.button>

          {step < 5 ? (
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => setStep((s) => Math.min(5, s + 1))}
              className="flex items-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 font-bold text-white hover:bg-emerald-800"
            >
              Next
              <ArrowRight className="h-4 w-4" />
            </motion.button>
          ) : (
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              disabled={loading}
              onClick={handleFinish}
              className="flex items-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 font-bold text-white hover:bg-emerald-800"
            >
              {loading ? 'Setting up...' : 'Complete Setup & Open Dashboard'}
              <CheckCircle2 className="h-5 w-5" />
            </motion.button>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
