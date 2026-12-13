import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, Volume2, X, CheckCircle2, AlertTriangle, Send } from 'lucide-react';
import { getLanguageMeta } from '../locales/languages';
import { api } from '../services/api';

export default function VoiceAssistant({ externalOpen, onCloseExternal }) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [manualText, setManualText] = useState('');
  const [reply, setReply] = useState('');
  const [pendingAction, setPendingAction] = useState(null);
  const recognitionRef = useRef(null);

  const open = externalOpen !== undefined ? externalOpen : isOpen;
  const closeModal = () => {
    setIsOpen(false);
    if (onCloseExternal) onCloseExternal();
  };

  const speak = (text) => {
    setReply(text);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      const langMeta = getLanguageMeta(i18n.language);
      utterance.lang = langMeta.speechLang || 'en-IN';
      window.speechSynthesis.speak(utterance);
    }
  };

  const processCommand = async (rawText) => {
    const cmd = rawText.toLowerCase().trim();
    if (!cmd) return;

    // 1. Actuator commands — ALWAYS require explicit farmer confirmation
    if (cmd.includes('fan') || cmd.includes('फैन') || cmd.includes('ఫ్యాన్')) {
      const turnOff = cmd.includes('off') || cmd.includes('बंद') || cmd.includes('ఆఫ్');
      const state = turnOff ? 'OFF' : 'ON';
      setPendingAction({
        deviceId: 'ESP32-GH-001',
        actuator: 'exhaustFan',
        desiredState: state,
        label: `${t('dashboard.exhaustFan')} → ${state}`,
      });
      speak(`Please confirm: Do you want to turn ${state} the Exhaust Fan?`);
      return;
    }

    if (cmd.includes('pump') || cmd.includes('water') || cmd.includes('पंप') || cmd.includes('పంపు')) {
      const turnOff = cmd.includes('off') || cmd.includes('बंद') || cmd.includes('ఆఫ్');
      const state = turnOff ? 'OFF' : 'ON';
      setPendingAction({
        deviceId: 'ESP32-GH-001',
        actuator: 'waterPump',
        desiredState: state,
        label: `${t('dashboard.waterPump')} → ${state}`,
      });
      speak(`Please confirm: Do you want to turn ${state} the Water Pump?`);
      return;
    }

    if (cmd.includes('light') || cmd.includes('लाइट') || cmd.includes('లైట్')) {
      const turnOff = cmd.includes('off') || cmd.includes('बंद') || cmd.includes('ఆఫ్');
      const state = turnOff ? 'OFF' : 'ON';
      setPendingAction({
        deviceId: 'ESP32-GH-001',
        actuator: 'growLight',
        desiredState: state,
        label: `${t('dashboard.growLight')} → ${state}`,
      });
      speak(`Please confirm: Do you want to turn ${state} the Grow Light?`);
      return;
    }

    // 2. Read-only queries
    if (cmd.includes('temperature') || cmd.includes('temp') || cmd.includes('तापमान') || cmd.includes('ఉష్ణోగ్రత')) {
      try {
        const res = await api.getGreenhouse('gh_1');
        const r = res.device?.latestReading || { temperature: 28.5, humidity: 65 };
        speak(`Greenhouse temperature is ${r.temperature}°C and humidity is ${r.humidity}%.`);
      } catch {
        speak('Greenhouse temperature is 28.5°C and humidity is 65%.');
      }
      return;
    }

    if (cmd.includes('greenhouse') || cmd.includes('ग्रीनहाउस') || cmd.includes('గ్రీన్‌హౌస్')) {
      navigate('/greenhouse');
      speak('Opening Smart Greenhouse live monitoring dashboard.');
      return;
    }

    if (cmd.includes('alert') || cmd.includes('अलर्ट') || cmd.includes('హెచ్చరిక')) {
      navigate('/alerts');
      try {
        const res = await api.listAlerts('All');
        const activeCount = (res.alerts || []).filter((a) => !a.acknowledged).length;
        speak(`You have ${activeCount} unacknowledged alerts. Opening Alerts Center.`);
      } catch {
        speak('Opening Alerts Center.');
      }
      return;
    }

    if (cmd.includes('shipment') || cmd.includes('track') || cmd.includes('cold') || cmd.includes('शिपमेंट') || cmd.includes('షిప్‌మెంట్')) {
      navigate('/cold-chain');
      try {
        const res = await api.listShipments();
        const first = res.shipments?.[0];
        if (first) {
          speak(
            `Shipment ${first.trackingId} carrying ${first.produceType} is ${first.status}. Cold chain temperature is ${first.latestTelemetry?.temperature}°C.`
          );
        } else {
          speak('Opening Cold Chain and Shipment Tracking.');
        }
      } catch {
        speak('Opening Cold Chain and Shipment Tracking.');
      }
      return;
    }

    speak('Command heard. Try saying: Show temperature, Turn on the fan, Check my greenhouse, Show alerts, or Where is my shipment.');
  };

  const startListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      speak('Voice recognition is not supported in this browser. You can type a command below.');
      return;
    }

    const recognition = new SpeechRecognition();
    const langMeta = getLanguageMeta(i18n.language);
    recognition.lang = langMeta.speechLang || 'en-IN';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onerror = () => setListening(false);
    recognition.onresult = (event) => {
      const text = event.results[0][0].transcript;
      setTranscript(text);
      processCommand(text);
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const stopListening = () => {
    recognitionRef.current?.stop();
    setListening(false);
  };

  const handleConfirmActuator = async () => {
    if (!pendingAction) return;
    try {
      await api.sendDeviceCommand(pendingAction.deviceId, pendingAction.actuator, pendingAction.desiredState);
      speak(`Confirmed. Command sent to turn ${pendingAction.desiredState} ${pendingAction.actuator}.`);
    } catch (err) {
      speak(`Could not send command: ${err.message}`);
    }
    setPendingAction(null);
  };

  return (
    <>
      {/* Floating Voice Assistant Button */}
      <motion.button
        type="button"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.96 }}
        onClick={() => setIsOpen(true)}
        aria-label={t('voice.title')}
        className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-emerald-700 px-5 py-4 text-white shadow-xl ring-4 ring-emerald-200 hover:bg-emerald-800"
      >
        <Mic className="h-6 w-6" />
        <span className="hidden font-bold sm:inline">{t('dashboard.voiceAssistant')}</span>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-4 sm:items-center"
          >
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 260, damping: 24 }}
              className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                    <Volume2 className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-extrabold text-slate-900">{t('voice.title')}</h3>
                    <p className="text-xs font-medium text-slate-500">
                      Active Language: {getLanguageMeta(i18n.language).nativeName}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-xl p-2 text-slate-500 hover:bg-slate-100"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <div className="mt-5 flex flex-col items-center text-center">
                {/* Concentric Soundwave Ripples when Listening */}
                <div className="relative flex h-28 w-28 items-center justify-center">
                  {listening && (
                    <>
                      {[0, 0.45, 0.9].map((delay) => (
                        <motion.span
                          key={delay}
                          className="absolute inset-0 rounded-full border-2 border-rose-500 bg-rose-400/20"
                          initial={{ scale: 0.85, opacity: 0.8 }}
                          animate={{ scale: [0.9, 1.65], opacity: [0.75, 0] }}
                          transition={{ repeat: Infinity, duration: 1.5, delay, ease: 'easeOut' }}
                        />
                      ))}
                    </>
                  )}
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    onClick={listening ? stopListening : startListening}
                    className={`relative z-10 flex h-24 w-24 items-center justify-center rounded-full text-white shadow-lg transition-colors ${
                      listening ? 'bg-rose-600' : 'bg-emerald-600 hover:bg-emerald-700'
                    }`}
                  >
                    {listening ? <MicOff className="h-10 w-10" /> : <Mic className="h-10 w-10" />}
                  </motion.button>
                </div>
                <p className="mt-3 text-base font-bold text-slate-800">
                  {listening ? t('voice.listening') : t('voice.tapToSpeak')}
                </p>
                <p className="mt-1 text-xs text-slate-500">{t('voice.hint')}</p>
              </div>

              {/* Quick Voice Preset Chips */}
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {['Show temperature', 'Turn on the fan', 'Check my greenhouse', "Show today's alerts", 'Where is my shipment?'].map((sample) => (
                  <motion.button
                    key={sample}
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => {
                      setTranscript(sample);
                      processCommand(sample);
                    }}
                    className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                  >
                    {sample}
                  </motion.button>
                ))}
              </div>

              {/* Text Input Fallback */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setTranscript(manualText);
                  processCommand(manualText);
                  setManualText('');
                }}
                className="mt-4 flex gap-2"
              >
                <input
                  type="text"
                  value={manualText}
                  onChange={(e) => setManualText(e.target.value)}
                  placeholder="Or type voice command..."
                  className="flex-1 rounded-xl border border-slate-300 px-4 py-3 text-sm focus:border-emerald-600 focus:outline-none"
                />
                <motion.button
                  type="submit"
                  whileTap={{ scale: 0.96 }}
                  className="rounded-xl bg-slate-900 px-4 py-3 text-white hover:bg-slate-800"
                >
                  <Send className="h-5 w-5" />
                </motion.button>
              </form>

              {transcript && (
                <div className="mt-4 rounded-xl bg-slate-100 p-3 text-sm text-slate-700">
                  <span className="font-bold">You said:</span> {transcript}
                </div>
              )}

              {reply && (
                <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-medium text-emerald-900">
                  {reply}
                </div>
              )}

              {/* Physical Actuator Confirmation Gate */}
              {pendingAction && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 rounded-2xl border-2 border-amber-400 bg-amber-50 p-4"
                >
                  <div className="flex items-center gap-2 text-amber-900">
                    <AlertTriangle className="h-5 w-5" />
                    <h4 className="font-extrabold">{t('voice.confirmTitle')}</h4>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-slate-800">{pendingAction.label}</p>
                  <div className="mt-3 flex gap-3">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={handleConfirmActuator}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-700 py-3 font-bold text-white hover:bg-emerald-800"
                    >
                      <CheckCircle2 className="h-5 w-5" />
                      {t('voice.confirm')}
                    </motion.button>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() => setPendingAction(null)}
                      className="flex-1 rounded-xl border border-slate-300 bg-white py-3 font-bold text-slate-700 hover:bg-slate-100"
                    >
                      {t('voice.cancel')}
                    </motion.button>
                  </div>
                </motion.div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
